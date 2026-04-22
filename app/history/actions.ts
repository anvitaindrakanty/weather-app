"use server";

import clientPromise from '@/lib/db';
import { ObjectId } from 'mongodb';
import { revalidatePath } from 'next/cache';

async function getCollection() {
  const client = await clientPromise;
  const db = client.db('weather_app');
  return db.collection('weather_records');
}

export async function createRecord(prevState: any, formData: FormData) {
  const location = formData.get('location') as string;
  const start_date = formData.get('start_date') as string;
  const end_date = formData.get('end_date') as string;
  const notes = (formData.get('notes') as string) || '';

  try {
    if (!location.trim()) throw new Error('Location is required.');
    
    const start = new Date(start_date);
    const end = new Date(end_date);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new Error('Please select valid start and end dates.');
    }
    if (end < start) {
      throw new Error('End date must be after or equal to the start date.');
    }

    const diffDays = (end.getTime() - start.getTime()) / (1000 * 3600 * 24);
    if (diffDays > 30) {
      throw new Error('Date range cannot exceed 30 days to avoid large queries.');
    }

    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`);
    const geoData = await geoRes.json();
    
    if (!geoData.results || geoData.results.length === 0) {
      throw new Error('Location could not be found. Please enter a valid city name.');
    }

    const resultLoc = geoData.results[0];
    const finalLocationName = `${resultLoc.name}, ${resultLoc.country || ''}`;

    const weatherRes = await fetch(
      `https://archive-api.open-meteo.com/v1/archive?latitude=${resultLoc.latitude}&longitude=${resultLoc.longitude}&start_date=${start_date}&end_date=${end_date}&daily=temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit`
    );
    
    const weatherData = await weatherRes.json();
    
    if (weatherData.error) {
       throw new Error(`Weather Data unavailable for this date range. (Try dates in the past)`);
    }

    let avgTemp = null;
    if (weatherData.daily && weatherData.daily.temperature_2m_max) {
        const maxT = weatherData.daily.temperature_2m_max;
        const minT = weatherData.daily.temperature_2m_min;
        const totalDays = maxT.length;
        let sum = 0;
        let validDays = 0;
        for(let i=0; i<totalDays; i++) {
           if (maxT[i] !== null && minT[i] !== null) {
              sum += (maxT[i] + minT[i]) / 2;
              validDays++;
           }
        }
        if (validDays > 0) {
           avgTemp = sum / validDays;
        } else {
           throw new Error('API returned no temperature data for the specific dates.');
        }
    } else {
       throw new Error('No temperature data structure returned by API.');
    }

    // Save to MongoDB
    const collection = await getCollection();
    await collection.insertOne({
      location: finalLocationName,
      start_date,
      end_date,
      avg_temp: avgTemp,
      notes,
      created_at: new Date()
    });
    
    revalidatePath('/history');
    return { success: true, message: `Successfully saved data for ${finalLocationName}` };

  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function getRecords() {
  try {
    const collection = await getCollection();
    const records = await collection.find({}).sort({ created_at: -1 }).toArray();
    // Serialize MongoDB ObjectIds to strings to pass them safely to the client side
    return records.map(r => ({
      ...r,
      _id: r._id.toString(),
      created_at: r.created_at.toISOString()
    }));
  } catch (e) {
    console.error("MongoDB View Error:", e);
    return [];
  }
}

export async function updateRecord(id: string, notes: string) {
  try {
    if (notes.length > 1000) {
      throw new Error('Notes must be under 1000 characters');
    }
    const collection = await getCollection();
    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { notes } }
    );
    if (result.matchedCount === 0) throw new Error("Record not found");
    revalidatePath('/history');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function deleteRecord(id: string) {
  try {
    const collection = await getCollection();
    await collection.deleteOne({ _id: new ObjectId(id) });
    revalidatePath('/history');
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
