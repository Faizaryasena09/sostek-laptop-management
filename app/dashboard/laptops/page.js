'use client';

import { useState, useEffect } from 'react';

// --- ICONS ---
const PencilIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
);
const TrashIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
);
const PlusIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
);
const SearchIcon = () => (
  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
);
const XIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
);

// --- REUSABLE MODAL ---
function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-md' }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overflow-x-hidden bg-black bg-opacity-50 backdrop-blur-sm p-4 transition-all">
      <div className={`relative w-full ${maxWidth} rounded-2xl bg-white shadow-2xl ring-1 ring-gray-200`}>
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

// --- FORMS ---

function LaptopForm({ initialData = null, onSubmit, onClose, isEdit = false, kelasList = [] }) {
    const [formData, setFormData] = useState({
        nama_pemilik: initialData?.nama_pemilik || '',
        no_loker: initialData?.no_loker || '',
        kelas_id: initialData?.kelas_id || (kelasList.length > 0 ? kelasList[0].id : '')
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!formData.nama_pemilik || !formData.no_loker) {
            setError('Nama Pemilik and No Loker are required.');
            return;
        }

        setLoading(true);
        const url = isEdit ? `/api/laptops/${initialData.id}` : '/api/laptops';
        const method = isEdit ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                const data = await res.json();
                // If editing, merge id. If adding, take new object
                onSubmit(isEdit ? { ...data.laptop, ...formData } : data.laptop); 
                onClose();
            } else {
                const data = await res.json();
                setError(data.message || 'Operation failed');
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pemilik</label>
                <input name="nama_pemilik" type="text" value={formData.nama_pemilik} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-black" placeholder="Ex: John Doe" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">No Loker</label>
                    <input name="no_loker" type="text" value={formData.no_loker} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-black" placeholder="Ex: A-1" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kelas</label>
                    <select name="kelas_id" value={formData.kelas_id} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-black">
                        {kelasList.map(k => (
                            <option key={k.id} value={k.id}>{k.nama_kelas}</option>
                        ))}
                    </select>
                </div>
            </div>
            
            {error && <p className="text-red-500 text-sm bg-red-50 p-2 rounded">{error}</p>}

            <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                <button type="submit" disabled={loading} className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50">
                    {loading ? 'Saving...' : (isEdit ? 'Update Laptop' : 'Add Laptop')}
                </button>
            </div>
        </form>
    );
}

function ImportLaptopForm({ onImportSuccess, onClose }) {
    const [file, setFile] = useState(null);
    const [isImporting, setIsImporting] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const handleImport = async () => {
        if (!file) {
            setError('Please select a file.');
            return;
        }
        setIsImporting(true);
        setError('');
        
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/api/laptops/import', { method: 'POST', body: formData });
            if (res.ok) {
                const { message } = await res.json();
                setSuccessMessage(message);
                onImportSuccess();
                setTimeout(onClose, 1500);
            } else {
                const { message } = await res.json();
                setError(message || 'Failed to import.');
            }
        } catch (err) {
            setError('Import failed.');
        } finally {
            setIsImporting(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative">
                <input type="file" accept=".xlsx, .xls, .csv" onChange={(e) => setFile(e.target.files[0])} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                <div className="text-gray-500">
                    {file ? <span className="text-blue-600 font-semibold">{file.name}</span> : <span>Click to select Excel file</span>}
                </div>
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            {successMessage && <p className="text-green-500 text-sm">{successMessage}</p>}
            
            <button onClick={handleImport} disabled={isImporting || !file} className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50">
                {isImporting ? 'Importing...' : 'Start Import'}
            </button>
        </div>
    );
}

// --- MAIN PAGE ---

export default function LaptopsPage() {
  const [laptops, setLaptops] = useState([]);
  const [filteredLaptops, setFilteredLaptops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [kelasList, setKelasList] = useState([]);
  const [classFilter, setClassFilter] = useState('');
  
  // Modal States
  const [modalType, setModalType] = useState(null); // 'add', 'import', 'edit', 'delete'
  const [selectedLaptop, setSelectedLaptop] = useState(null);

  // Fetch Data
  async function fetchLaptops() {
    setLoading(true);
    try {
        const res = await fetch('/api/laptops');
        if (res.ok) {
            const data = await res.json();
            const list = Array.isArray(data) ? data : [];
            setLaptops(list);
            setFilteredLaptops(list);
        } else {
            setLaptops([]);
        }
    } catch(e) { console.error(e); } 
    finally { setLoading(false); }
  }

  async function fetchKelas() {
      try {
          const res = await fetch('/api/kelas');
          if(res.ok) {
              const data = await res.json();
              setKelasList(Array.isArray(data) ? data : []);
          }
      } catch (e) { console.error(e); }
  }

  useEffect(() => {
    fetchLaptops();
    fetchKelas();
  }, []);

  // Search and Filter Logic
  useEffect(() => {
    const lowerQuery = searchQuery.toLowerCase();
    let filtered = laptops.filter(laptop => 
        (laptop.nama_pemilik?.toLowerCase().includes(lowerQuery) || 
        laptop.no_loker?.toLowerCase().includes(lowerQuery))
    );

    if (classFilter) {
        filtered = filtered.filter(laptop => laptop.kelas_id == classFilter);
    }
    
    setFilteredLaptops(filtered);
  }, [searchQuery, classFilter, laptops]);

  // Handlers
  const handleAddSuccess = (newLaptop) => {
      // Optimistic update or refetch
      fetchLaptops(); 
  };
  
  const handleUpdateSuccess = (updatedLaptop) => {
      setLaptops(laptops.map(l => l.id === updatedLaptop.id ? updatedLaptop : l));
  };

  const handleDeleteConfirm = async () => {
      if (!selectedLaptop) return;
      
      const res = await fetch(`/api/laptops/${selectedLaptop.id}`, { method: 'DELETE' });
      if (res.ok) {
          setLaptops(laptops.filter(l => l.id !== selectedLaptop.id));
          closeModal();
      } else {
          alert("Failed to delete");
      }
  };

  const openModal = (type, data = null) => {
      setModalType(type);
      setSelectedLaptop(data);
  };

  const closeModal = () => {
      setModalType(null);
      setSelectedLaptop(null);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      
      {/* 1. HEADER & ACTIONS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
            <h1 className="text-3xl font-bold text-gray-900">Data Siswa</h1>
            <p className="text-gray-500 text-sm mt-1">Total {laptops.length} data Siswa.</p>
        </div>
        <div className="flex gap-3">
            <a href="/api/laptops/template" download className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm">
                Download Template
            </a>
             <button onClick={() => openModal('import')} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm">
                Import Excel
            </button>
            <button onClick={() => openModal('add')} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm">
                <PlusIcon /> Add Laptop
            </button>
        </div>
      </div>

      {/* 2. SEARCH & FILTER BARS */}
      <div className="mb-6 flex gap-4">
        <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchIcon />
            </div>
            <input 
                type="text" 
                placeholder="Search by name, locker..." 
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-150 ease-in-out text-black"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
        </div>
        <div className="relative">
            <select 
                value={classFilter} 
                onChange={(e) => setClassFilter(e.target.value)}
                className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-lg leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-150 ease-in-out text-black"
            >
                <option value="">All Classes</option>
                {kelasList.map(k => (
                    <option key={k.id} value={k.id}>{k.nama_kelas}</option>
                ))}
            </select>
        </div>
      </div>

      {/* 3. TABLE */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
            <div className="p-12 text-center text-gray-500">Loading data...</div>
        ) : filteredLaptops.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
                <p>No laptops found matching your criteria.</p>
            </div>
        ) : (
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Locker</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Class</th>
                            <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredLaptops.map((laptop) => (
                            <tr key={laptop.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs mr-3">
                                            {laptop.nama_pemilik?.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="text-sm font-medium text-gray-900">{laptop.nama_pemilik}</div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <span className="bg-gray-100 text-gray-800 py-1 px-2 rounded-md text-xs font-bold">{laptop.no_loker}</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {laptop.kelas || '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => openModal('edit', laptop)} className="text-indigo-600 hover:text-indigo-900 mr-3 p-1 hover:bg-indigo-50 rounded">
                                        <PencilIcon />
                                    </button>
                                    <button onClick={() => openModal('delete', laptop)} className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded">
                                        <TrashIcon />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </div>

      {/* --- MODALS SECTION --- */}
      
      <Modal isOpen={modalType === 'add'} onClose={closeModal} title="Add New Laptop">
        <LaptopForm onSubmit={handleAddSuccess} onClose={closeModal} kelasList={kelasList} />
      </Modal>

      {/* EDIT MODAL */}
      <Modal isOpen={modalType === 'edit'} onClose={closeModal} title="Edit Laptop">
        <LaptopForm isEdit={true} initialData={selectedLaptop} onSubmit={handleUpdateSuccess} onClose={closeModal} kelasList={kelasList} />
      </Modal>

      {/* IMPORT MODAL */}
      <Modal isOpen={modalType === 'import'} onClose={closeModal} title="Import Data">
        <ImportLaptopForm onImportSuccess={fetchLaptops} onClose={closeModal} />
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal isOpen={modalType === 'delete'} onClose={closeModal} title="Confirm Deletion">
         <div className="space-y-4">
            <p className="text-gray-600">
                Are you sure you want to delete the laptop assigned to <span className="font-bold text-gray-900">{selectedLaptop?.nama_pemilik}</span>? 
                This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3 mt-6">
                <button onClick={closeModal} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                <button onClick={handleDeleteConfirm} className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700">Delete</button>
            </div>
         </div>
      </Modal>

    </div>
  );
}