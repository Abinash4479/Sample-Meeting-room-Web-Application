import React, { useEffect, useState } from 'react';
import api from '../api';

export default function MyBookings(){
  const [items,setItems] = useState([]);

  const load = async()=>{
    const { data } = await api.get('/api/bookings/me');
    setItems(data);
  };
  const cancel = async(id)=>{
    await api.post(`/api/bookings/${id}/cancel`);
    load();
  };
  const checkin = async(id)=>{
    await api.post('/api/checkins', { booking_id: id, method: 'MANUAL' });
    load();
  }
  useEffect(()=>{ load(); }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">My Bookings</h1>
      <div className="grid gap-3">
        {items.map(b=>(
          <div key={b.id} className="bg-white p-4 rounded shadow flex justify-between">
            <div>
              <div className="font-semibold">{b.title}</div>
              <div className="text-sm text-gray-600">{new Date(b.startTime).toLocaleString()} → {new Date(b.endTime).toLocaleString()}</div>
              <div className="text-sm">Room: {b.room.name}</div>
              <div className="text-sm">Status: {b.status}</div>
            </div>
            <div className="flex gap-2 h-fit">
              {b.status==='BOOKED' && <button onClick={()=>checkin(b.id)} className="bg-emerald-600 text-white px-3 py-1 rounded">Check-in</button>}
              {b.status==='BOOKED' && <button onClick={()=>cancel(b.id)} className="bg-red-600 text-white px-3 py-1 rounded">Cancel</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
