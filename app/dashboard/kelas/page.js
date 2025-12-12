'use client';

import { useState, useEffect } from 'react';

// --- ICONS ---
const PlusIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
);
const TrashIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
);
const SearchIcon = () => (
  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
);
const XIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
);
const ClassIcon = () => (
  <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 14l9-5-9-5-9 5 9 5z" /><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" /></svg>
);

// --- REUSABLE MODAL ---
function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden bg-black bg-opacity-50 backdrop-blur-sm p-4 transition-all">
      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl ring-1 ring-gray-200">
        <div className="flex items-center justify-between border-b p-4">
          <h3 className="text-xl font-bold text-gray-800">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:bg-gray-100 rounded-lg p-1">
            <XIcon />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// --- ADD FORM COMPONENT ---
function AddKelasForm({ onKelasAdded, onClose }) {
    const [namaKelas, setNamaKelas] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        if (!namaKelas.trim()) {
            setError('Class name is required.');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/kelas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nama_kelas: namaKelas }),
            });

            const data = await res.json();
            if (res.ok) {
                onKelasAdded(data.kelas);
                setNamaKelas('');
                onClose();
            } else {
                setError(data.message || 'Failed to add class.');
            }
        } catch (err) {
            setError('Network error occurred.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Class Name</label>
                <input
                    type="text"
                    value={namaKelas}
                    onChange={(e) => setNamaKelas(e.target.value)}
                    className="w-full text-black px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors"
                    placeholder="e.g., XII IPA 1"
                    autoFocus
                />
            </div>
            {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-200">{error}</div>}
            
            <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm font-medium">Cancel</button>
                <button type="submit" disabled={loading} className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium">
                    {loading ? 'Saving...' : 'Add Class'}
                </button>
            </div>
        </form>
    );
}

// --- MAIN PAGE ---
export default function KelasPage() {
    const [kelasList, setKelasList] = useState([]);
    const [filteredKelas, setFilteredKelas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    
    // Modal States
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [deleteModalData, setDeleteModalData] = useState(null); // stores the class object to be deleted

    async function fetchKelas() {
        setLoading(true);
        try {
            const res = await fetch('/api/kelas');
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : [];
                setKelasList(list);
                setFilteredKelas(list);
            } else {
                setKelasList([]);
            }
        } catch (e) {
            setKelasList([]);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchKelas();
    }, []);

    // Search Logic
    useEffect(() => {
        const lowerQuery = searchQuery.toLowerCase();
        const filtered = kelasList.filter(k => 
            k.nama_kelas.toLowerCase().includes(lowerQuery)
        );
        // Sort alphabetically
        filtered.sort((a, b) => a.nama_kelas.localeCompare(b.nama_kelas));
        setFilteredKelas(filtered);
    }, [searchQuery, kelasList]);

    const handleKelasAdded = (newKelas) => {
        const updatedList = [...kelasList, newKelas];
        setKelasList(updatedList);
    };

    const confirmDelete = async () => {
        if (!deleteModalData) return;
        
        try {
            const res = await fetch(`/api/kelas/${deleteModalData.id}`, { method: 'DELETE' });
            if (res.ok) {
                setKelasList(kelasList.filter(k => k.id !== deleteModalData.id));
                setDeleteModalData(null);
            } else {
                alert('Failed to delete class.');
            }
        } catch (e) {
            alert('Error deleting class.');
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            
            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Class Management</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage academic classes and groups.</p>
                </div>
                <button 
                    onClick={() => setIsAddModalOpen(true)} 
                    className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-all hover:shadow-md"
                >
                    <PlusIcon /> Add Class
                </button>
            </div>

            {/* SEARCH BAR */}
            <div className="mb-6 relative max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <SearchIcon />
                </div>
                <input 
                    type="text" 
                    placeholder="Search classes..." 
                    className="block text-black w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-150 ease-in-out"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* CONTENT GRID */}
            {loading ? (
                <div className="flex justify-center p-12 text-gray-500">Loading classes...</div>
            ) : filteredKelas.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                    <div className="mx-auto h-12 w-12 text-gray-300 mb-3">
                         <ClassIcon />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No classes found</h3>
                    <p className="text-gray-500 text-sm">Get started by creating a new class.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredKelas.map((kelas) => (
                        <div key={kelas.id} className="group bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-indigo-50 flex items-center justify-center">
                                    <ClassIcon />
                                </div>
                                <span className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                                    {kelas.nama_kelas}
                                </span>
                            </div>
                            <button 
                                onClick={() => setDeleteModalData(kelas)}
                                className="text-gray-400 hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition-colors"
                                title="Delete Class"
                            >
                                <TrashIcon />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* ADD MODAL */}
            <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Create New Class">
                <AddKelasForm onKelasAdded={handleKelasAdded} onClose={() => setIsAddModalOpen(false)} />
            </Modal>

            {/* DELETE CONFIRMATION MODAL */}
            <Modal isOpen={!!deleteModalData} onClose={() => setDeleteModalData(null)} title="Confirm Deletion">
                <div className="space-y-4">
                    <p className="text-gray-600">
                        Are you sure you want to delete class <span className="font-bold text-gray-900">{deleteModalData?.nama_kelas}</span>? 
                        This action cannot be undone.
                    </p>
                    <div className="flex justify-end gap-3 mt-6">
                        <button 
                            onClick={() => setDeleteModalData(null)} 
                            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 text-sm font-medium"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={confirmDelete} 
                            className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 text-sm font-medium"
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </Modal>

        </div>
    );
}