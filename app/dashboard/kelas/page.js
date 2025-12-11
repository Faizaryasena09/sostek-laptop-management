'use client';

import { useState, useEffect } from 'react';

function AddKelasForm({ onKelasAdded }) {
    const [namaKelas, setNamaKelas] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!namaKelas) {
            setError('Class name is required.');
            return;
        }

        const res = await fetch('/api/kelas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nama_kelas: namaKelas }),
        });

        const data = await res.json();
        if (res.ok) {
            onKelasAdded(data.kelas);
            setSuccess(data.message);
            setNamaKelas('');
        } else {
            setError(data.message || 'Failed to add class.');
        }
    };

    return (
        <div className="mb-8 bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4 text-primary-blue">Add New Class</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="namaKelas" className="block text-sm font-medium text-gray-700">
                        Class Name
                    </label>
                    <input
                        type="text"
                        id="namaKelas"
                        value={namaKelas}
                        onChange={(e) => setNamaKelas(e.target.value)}
                        className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    />
                </div>
                {error && <p className="text-red-500 text-sm">{error}</p>}
                {success && <p className="text-green-500 text-sm">{success}</p>}
                <button
                    type="submit"
                    className="w-full bg-primary-blue hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition duration-150 ease-in-out"
                >
                    Add Class
                </button>
            </form>
        </div>
    );
}

function KelasList({ kelasList, onDelete }) {
    if (!kelasList || kelasList.length === 0) {
        return <p>No classes found.</p>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4 text-primary-blue">Class List</h2>
            <ul className="divide-y divide-gray-200">
                {kelasList.map((kelas) => (
                    <li key={kelas.id} className="py-3 flex justify-between items-center">
                        <span className="text-gray-900">{kelas.nama_kelas}</span>
                        <button
                            onClick={() => onDelete(kelas.id)}
                            className="text-red-600 hover:text-red-900 text-sm"
                        >
                            Delete
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}


export default function KelasPage() {
    const [kelasList, setKelasList] = useState([]);
    const [loading, setLoading] = useState(true);

    async function fetchKelas() {
        setLoading(true);
        const res = await fetch('/api/kelas');
        if (res.ok) {
            const data = await res.json();
            setKelasList(Array.isArray(data) ? data : []);
        } else {
            setKelasList([]);
        }
        setLoading(false);
    }

    useEffect(() => {
        fetchKelas();
    }, []);

    const handleKelasAdded = (newKelas) => {
        setKelasList([...kelasList, newKelas].sort((a, b) => a.nama_kelas.localeCompare(b.nama_kelas)));
    };

    const handleKelasDeleted = async (id) => {
        if (window.confirm('Are you sure you want to delete this class? This cannot be undone.')) {
            const res = await fetch(`/api/kelas/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setKelasList(kelasList.filter(k => k.id !== id));
            } else {
                alert('Failed to delete class.');
            }
        }
    };

    if (loading) {
        return <p>Loading classes...</p>;
    }

    return (
        <div>
            <h1 className="text-4xl font-bold mb-8 text-primary-blue">Manage Classes</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                    <AddKelasForm onKelasAdded={handleKelasAdded} />
                </div>
                <div className="md:col-span-2">
                    <KelasList kelasList={kelasList} onDelete={handleKelasDeleted} />
                </div>
            </div>
        </div>
    );
}
