import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Rooms(){
  const [rooms,setRooms] = useState([]);
  const [filters,setFilters] = useState({ q:'', location:'', minCapacity:'', amenity:'' });

  const fetchRooms = async ()=>{
    const params = Object.fromEntries(Object.entries(filters).filter(([k,v])=>v));
    const { data } = await api.get('/api/rooms', { params });
    setRooms(data);
  };
  useEffect(()=>{ fetchRooms(); }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Find a Meeting Room</h1>
      <div className="bg-white p-4 rounded shadow mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <input className="border p-2 rounded" placeholder="Search" value={filters.q} onChange={e=>setFilters(f=>({...f, q:e.target.value}))}/>
        <input className="border p-2 rounded" placeholder="Location" value={filters.location} onChange={e=>setFilters(f=>({...f, location:e.target.value}))}/>
        <input className="border p-2 rounded" type="number" placeholder="Min Capacity" value={filters.minCapacity} onChange={e=>setFilters(f=>({...f, minCapacity:e.target.value}))}/>
        <input className="border p-2 rounded" placeholder="Amenity (e.g., TV)" value={filters.amenity} onChange={e=>setFilters(f=>({...f, amenity:e.target.value}))}/>
        <button onClick={fetchRooms} className="bg-blue-600 text-white p-2 rounded md:col-span-4">Search</button>
      </div>

      <div className="grid gap-3">
        {rooms.map(r=>(
          <RoomCard key={r.id} room={r} />
        ))}
      </div>
    </div>
  )
}

function parseAmenities(a){ try{ return JSON.parse(a||'[]'); }catch{return (a||'').split(',').map(s=>s.trim()); } }

function RoomCard({room}){
  const [title,setTitle] = useState('Team Sync');
  const [description,setDescription] = useState('');
  const [start,setStart] = useState('');
  const [end,setEnd] = useState('');
  const [msg,setMsg] = useState('');

  const book = async ()=>{
    try{
      const { data } = await api.post('/api/bookings', {
        room_id: room.id, title, description, start_time: start, end_time: end
      });
      setMsg('Booked! ID: '+data.id);
    }catch(err){
      setMsg(err.response?.data?.error || 'Failed to book');
    }
  }

  const amenities = parseAmenities(room.amenities);

  return (
    <div className="bg-white p-4 rounded shadow">
      <div className="flex gap-4">
        {room.imageUrl && <img src={room.imageUrl} className="w-40 h-24 object-cover rounded" />}
        <div className="flex-1">
          <h2 className="text-lg font-semibold">{room.name} — {room.location}</h2>
          <div className="text-sm text-gray-600">Capacity: {room.capacity} | Amenities: {amenities.join(', ')}</div>
        </div>
      </div>
      <div className="grid md:grid-cols-5 gap-2 mt-3">
        <input className="border p-2 rounded md:col-span-2" placeholder="Meeting title" value={title} onChange={e=>setTitle(e.target.value)}/>
        <input className="border p-2 rounded md:col-span-2" placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)}/>
        <input className="border p-2 rounded" type="datetime-local" value={start} onChange={e=>setStart(e.target.value)}/>
        <input className="border p-2 rounded" type="datetime-local" value={end} onChange={e=>setEnd(e.target.value)}/>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <button onClick={book} className="bg-green-600 text-white p-2 rounded">Book</button>
        {msg && <div className="text-sm">{msg}</div>}
      </div>
    </div>
  )
}
