'use client';

import { useState, useEffect } from 'react';

// --- ICONS ---
const CheckCircleIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
);
const ClipboardListIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
);
const ShieldExclamationIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 14H10v-2h2v2zm0-4H10V7h2v6z"/></svg>
);
const ChartBarIcon = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M22 21H2V3h2v16h2V11h2v8h2V7h2v12h2v-4h2v4h2V3h2v18z"/></svg>
);
const XIcon = ({ className }) => (<svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>);
const PlusIcon = ({ className }) => (<svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>);


const tabs = [
  { name: 'Overview & Statistik', icon: ChartBarIcon, component: 'Overview' },
  { name: 'Pengabsenan Laptop', icon: CheckCircleIcon, component: 'Absensi' },
  { name: 'Belum Mengumpulkan', icon: ShieldExclamationIcon, component: 'BelumMengumpulkan' },
  { name: 'Perizinan Laptop', icon: ClipboardListIcon, component: 'Perizinan' },
  { name: 'Sita Laptop', icon: ShieldExclamationIcon, component: 'Sita' },
];

const StatsChart = ({ data }) => {
    if (!data || data.length === 0) {
        return (
            <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">No data available for chart.</p>
            </div>
        );
    }

    const maxValue = Math.max(...data.map(item => item.count), 0) || 1;
    const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className="w-full h-64 bg-white p-4 rounded-lg shadow-md flex items-end justify-around gap-2">
            {data.map((item, index) => {
                const date = new Date(item.date);
                // Adjust for timezone to prevent off-by-one day errors
                const adjustedDate = new Date(date.valueOf() + date.getTimezoneOffset() * 60 * 1000);
                const barHeight = (item.count / maxValue) * 100;
                
                return (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                        <div className="relative w-full h-full flex items-end justify-center group">
                            <div 
                                className="w-3/4 bg-blue-500 hover:bg-blue-600 transition-colors rounded-t-md"
                                style={{ height: `${barHeight}%` }}
                            >
                                <span className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-700 text-white text-xs rounded py-1 px-2">
                                    {item.count}
                                </span>
                            </div>
                        </div>
                        <span className="text-xs text-gray-500">{dayLabels[adjustedDate.getDay()]}</span>
                    </div>
                );
            })}
        </div>
    );
};

const OverviewContent = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            try {
                const res = await fetch('/api/statistik');
                if (res.ok) {
                    setStats(await res.json());
                } else {
                    console.error("Failed to fetch stats");
                    setStats(null);
                }
            } catch (error) {
                console.error("Error fetching stats:", error);
                setStats(null);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return <div className="text-center p-8 text-gray-500">Loading statistics...</div>;
    }

    if (!stats) {
        return <div className="text-center p-8 text-red-500">Failed to load statistics.</div>;
    }
    
    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Overview & Statistics</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-gray-500 text-sm font-medium">Laptops Checked In (Today)</h3>
                    <p className="text-3xl font-bold text-green-600 mt-2">{stats.laptopsCheckedIn}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-gray-500 text-sm font-medium">Laptops with Permit (Active)</h3>
                    <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.laptopsWithPermit}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-gray-500 text-sm font-medium">Laptops Confiscated</h3>
                    <p className="text-3xl font-bold text-red-600 mt-2">{stats.laptopsConfiscated}</p>
                </div>
            </div>
            <div className="mt-8">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Check-in Trends (Last 7 Days)</h3>
                <StatsChart data={stats.checkInTrends} />
            </div>
        </div>
    );
};

const AbsensiContent = () => {
    const [laptops, setLaptops] = useState([]);
    const [selectedLaptops, setSelectedLaptops] = useState([]);
    const [buttonAction, setButtonAction] = useState('disabled'); // 'kumpulkan', 'batal', or 'disabled'
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [kelasList, setKelasList] = useState([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const today = new Date();
    const dateString = today.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    async function fetchData() {
        setLoading(true);
        try {
            const [laptopsRes, kelasRes] = await Promise.all([
                fetch('/api/laptops'),
                fetch('/api/kelas')
            ]);

            if (laptopsRes.ok) {
                const data = await laptopsRes.json();
                setLaptops(Array.isArray(data) ? data : []);
            } else {
                setLaptops([]);
            }

            if (kelasRes.ok) {
                setKelasList(await kelasRes.json());
            }

        } catch(e) { 
            console.error(e);
            setLaptops([]);
        } 
        finally { setLoading(false); }
    }

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        if (selectedLaptops.length === 0) {
            setButtonAction('disabled');
            return;
        }

        const laptopsInSelection = laptops.filter(l => selectedLaptops.includes(l.id));
        const allCollected = laptopsInSelection.every(l => l.status === 'Mengumpulkan');
        const allNotCollected = laptopsInSelection.every(l => l.status === 'Belum Mengumpulkan');

        if (allCollected) {
            setButtonAction('batal');
        } else if (allNotCollected) {
            setButtonAction('kumpulkan');
        } else {
            setButtonAction('disabled');
        }
    }, [selectedLaptops, laptops]);

    const handleSelectAll = (e) => {
        const filtered = filteredLaptops; // Select all from currently filtered list
        if (e.target.checked) {
            setSelectedLaptops(filtered.map(l => l.id));
        } else {
            setSelectedLaptops([]);
        }
    };

    const handleSelectOne = (e, id) => {
        if (e.target.checked) {
            setSelectedLaptops([...selectedLaptops, id]);
        } else {
            setSelectedLaptops(selectedLaptops.filter(laptopId => laptopId !== id));
        }
    };

    const handleMasterAction = async () => {
        if (buttonAction === 'disabled') return;

        setUpdating(true);
        const newStatus = buttonAction === 'kumpulkan' ? 'Mengumpulkan' : 'Belum Mengumpulkan';
        
        try {
            const res = await fetch('/api/pendataan/absen', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ laptopIds: selectedLaptops, status: newStatus }),
            });

            if (res.ok) {
                await fetchData();
                setSelectedLaptops([]);
            } else {
                const errorData = await res.json();
                alert(`Failed to update status: ${errorData.message}`);
            }

        } catch (error) {
            alert(`An error occurred: ${error.message}`);
        } finally {
            setUpdating(false);
        }
    };
    
    const getStatusBadge = (status) => {
        if (status === 'Mengumpulkan') return 'bg-green-100 text-green-800';
        return 'bg-yellow-100 text-yellow-800';
    };

    const filteredLaptops = laptops.filter(laptop => {
        const matchesClass = selectedClass ? laptop.kelas === selectedClass : true;
        const matchesSearch = searchTerm ? laptop.nama_pemilik.toLowerCase().includes(searchTerm.toLowerCase()) : true;
        return matchesClass && matchesSearch;
    });

    if (loading) {
        return (
             <div className="bg-white p-6 rounded-lg shadow-md text-center">
                <p className="text-gray-500">Loading laptop data...</p>
            </div>
        )
    }

    const getButtonText = () => {
        if (buttonAction === 'kumpulkan') return `Kumpulkan ${selectedLaptops.length} Terpilih`;
        if (buttonAction === 'batal') return `Batal Kumpulkan ${selectedLaptops.length} Terpilih`;
        return 'Pilih Aksi';
    }

    return (
    <div>
        <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Pengabsenan Laptop</h2>
            <p className="text-gray-500">{dateString}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <input 
                    type="text"
                    placeholder="Cari nama pemilik..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="md:col-span-2 p-2 border border-gray-300 rounded-lg"
                 />
                 <select 
                    value={selectedClass} 
                    onChange={e => setSelectedClass(e.target.value)} 
                    className="p-2 border border-gray-300 rounded-lg"
                >
                    <option value="">Semua Kelas</option>
                    {kelasList.map(k => <option key={k.id} value={k.nama_kelas}>{k.nama_kelas}</option>)}
                </select>
            </div>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Daftar Laptop ({filteredLaptops.length})</h3>
                <button 
                    onClick={handleMasterAction}
                    disabled={buttonAction === 'disabled' || updating}
                    className={`px-4 py-2 text-sm font-medium text-white rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed
                        ${buttonAction === 'kumpulkan' ? 'bg-blue-600 hover:bg-blue-700' : ''}
                        ${buttonAction === 'batal' ? 'bg-yellow-600 hover:bg-yellow-700' : ''}
                        ${buttonAction === 'disabled' ? 'bg-gray-400' : ''}
                    `}
                >
                    {updating ? 'Updating...' : getButtonText()}
                </button>
            </div>
            
            <div className="overflow-x-auto border border-gray-200 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left">
                                <input 
                                    type="checkbox" 
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    onChange={handleSelectAll}
                                    checked={filteredLaptops.length > 0 && selectedLaptops.length === filteredLaptops.length}
                                />
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pemilik</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loker</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kelas</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredLaptops.map((laptop) => (
                            <tr key={laptop.id} className={selectedLaptops.includes(laptop.id) ? 'bg-blue-50' : ''}>
                                <td className="px-4 py-4">
                                     <input 
                                        type="checkbox" 
                                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        checked={selectedLaptops.includes(laptop.id)}
                                        onChange={(e) => handleSelectOne(e, laptop.id)}
                                    />
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{laptop.nama_pemilik}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{laptop.no_loker}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{laptop.kelas}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`py-1 px-3 rounded-full text-xs font-semibold ${getStatusBadge(laptop.status)}`}>
                                        {laptop.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
    );
};
const PerizinanContent = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [permits, setPermits] = useState([]);
    const [laptops, setLaptops] = useState([]);
    const [kelasList, setKelasList] = useState([]);
    const [filteredLaptops, setFilteredLaptops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    
    // Form state for modal
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedLaptopId, setSelectedLaptopId] = useState('');
    const [reason, setReason] = useState('');
    const [fromDateTime, setFromDateTime] = useState('');
    const [toDateTime, setToDateTime] = useState('');

    // State for main page filters
    const [searchTerm, setSearchTerm] = useState('');
    const [classFilter, setClassFilter] = useState('');


    const fetchPermits = async () => {
        try {
            const res = await fetch('/api/perizinan');
            if (res.ok) {
                const data = await res.json();
                setPermits(Array.isArray(data) ? data : []);
            } else {
                console.error('Failed to fetch permits');
                setPermits([]);
            }
        } catch (error) {
            console.error('Error fetching permits:', error);
            setPermits([]);
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const [laptopsRes, kelasRes] = await Promise.all([
                fetch('/api/laptops'),
                fetch('/api/kelas'),
                fetchPermits()
            ]);
            if (laptopsRes.ok) setLaptops(await laptopsRes.json());
            if (kelasRes.ok) setKelasList(await kelasRes.json());
            setLoading(false);
        };
        fetchData();
    }, []);

    useEffect(() => {
        if (selectedClass) {
            setFilteredLaptops(laptops.filter(l => l.kelas === selectedClass));
        } else {
            setFilteredLaptops(laptops);
        }
        setSelectedLaptopId(''); // Reset laptop selection when class changes
    }, [selectedClass, laptops]);

    const groupPermitsByDate = (permits) => {
        return permits.reduce((acc, permit) => {
            const date = new Date(permit.from).toLocaleDateString('en-CA'); // YYYY-MM-DD
            if (!acc[date]) {
                acc[date] = [];
            }
            acc[date].push(permit);
            return acc;
        }, {});
    };

    const resetForm = () => {
        setSelectedClass('');
        setSelectedLaptopId('');
        setReason('');
        setFromDateTime('');
        setToDateTime('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedLaptopId || !reason || !fromDateTime || !toDateTime) {
            alert('Please fill all required fields.');
            return;
        }
        setSubmitting(true);
        try {
            const res = await fetch('/api/perizinan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    laptopId: parseInt(selectedLaptopId),
                    reason,
                    fromDateTime,
                    toDateTime,
                }),
            });

            if (res.ok) {
                await fetchPermits(); // Refetch permits
                setIsModalOpen(false);
                resetForm();
            } else {
                const errorData = await res.json();
                alert(`Failed to create permit: ${errorData.error}`);
            }
        } catch (error) {
            console.error('Error submitting permit:', error);
            alert('An error occurred while creating the permit.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (permitId) => {
        if (!window.confirm('Are you sure you want to delete this permit?')) {
            return;
        }

        try {
            const res = await fetch('/api/perizinan', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ permitId }),
            });

            if (res.ok) {
                await fetchPermits(); // Refetch permits to update the UI
            } else {
                const errorData = await res.json();
                alert(`Failed to delete permit: ${errorData.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error deleting permit:', error);
            alert('An error occurred while deleting the permit.');
        }
    };

    const filteredPermitsList = permits.filter(p => {
        const matchesClass = classFilter ? p.laptop.kelas === classFilter : true;
        const matchesSearch = searchTerm ? p.laptop.nama_pemilik.toLowerCase().includes(searchTerm.toLowerCase()) : true;
        return matchesClass && matchesSearch;
    });

    const groupedPermits = groupPermitsByDate(filteredPermitsList);
    const todayStr = new Date().toLocaleDateString('en-CA');
    const sortedDates = Object.keys(groupedPermits).sort((a, b) => new Date(b) - new Date(a));
    
    if (loading) {
        return (
             <div className="bg-white p-6 rounded-lg shadow-md text-center">
                <p className="text-gray-500">Loading permit data...</p>
            </div>
        )
    }

    return (
    <div>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Perizinan Laptop</h2>
            <button onClick={() => setIsModalOpen(true)} className="flex items-center justify-center bg-blue-600 text-white px-4 py-2 rounded-lg shadow-md hover:bg-blue-700">
                <PlusIcon className="w-5 h-5 mr-1" />
                Tambah Izin
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-white rounded-lg shadow-md">
            <input 
                type="text"
                placeholder="Cari nama pemilik..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="md:col-span-2 p-2 border border-gray-300 rounded-lg"
                />
                <select 
                value={classFilter} 
                onChange={e => setClassFilter(e.target.value)} 
                className="p-2 border border-gray-300 rounded-lg"
            >
                <option value="">Semua Kelas</option>
                {kelasList.map(k => <option key={k.id} value={k.nama_kelas}>{k.nama_kelas}</option>)}
            </select>
        </div>

        {/* Modal */}
        {isModalOpen && (
             <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg">
                     <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-gray-800">Form Perizinan</h3>
                        <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:bg-gray-100 rounded-lg p-1"><XIcon className="w-6 h-6" /></button>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Form fields */}
                        <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg">
                            <option value="">Pilih Kelas</option>
                            {kelasList.map(k => <option key={k.id} value={k.nama_kelas}>{k.nama_kelas}</option>)}
                        </select>
                        <select value={selectedLaptopId} onChange={(e) => setSelectedLaptopId(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" required>
                            <option value="">Pilih Nama Pemilik</option>
                            {filteredLaptops.map(l => <option key={l.id} value={l.id}>{l.nama_pemilik} ({l.no_loker})</option>)}
                        </select>
                        <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Alasan" className="w-full p-2 border border-gray-300 rounded-lg" required />
                        <div className="grid grid-cols-2 gap-4">
                            <input type="datetime-local" value={fromDateTime} onChange={(e) => setFromDateTime(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" required />
                            <input type="datetime-local" value={toDateTime} onChange={(e) => setToDateTime(e.target.value)} className="w-full p-2 border border-gray-300 rounded-lg" required />
                        </div>
                        <div className="flex justify-end gap-3 pt-4">
                             <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200" disabled={submitting}>Cancel</button>
                            <button type="submit" className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700" disabled={submitting}>
                                {submitting ? 'Submitting...' : 'Buat Izin'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        {/* Display Permits */}
        <div className="space-y-6">
            {filteredPermitsList.length === 0 && !loading ? (
                <div className="text-center text-gray-500 mt-8">No permits found for the selected filter.</div>
            ) : sortedDates.map(date => (
                <div key={date} className={`p-4 rounded-lg ${date === todayStr ? 'bg-blue-50 border-2 border-blue-500' : 'bg-white shadow-md'}`}>
                    <h3 className="font-bold text-lg mb-2 text-gray-800">
                        {new Date(date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        {date === todayStr && <span className="text-sm text-blue-600 ml-2">(Hari Ini)</span>}
                    </h3>
                    <div className="space-y-2">
                        {groupedPermits[date]?.map(permit => (
                            <div key={permit.id} className="p-3 bg-gray-50 rounded-md flex justify-between items-center">
                                <div>
                                    <p className="font-semibold text-gray-900">{permit.laptop.nama_pemilik} <span className="font-normal text-gray-600">({permit.laptop.kelas})</span></p>
                                    <p className="text-sm text-gray-500">{permit.reason}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="text-sm text-gray-500 text-right">
                                        <p>{new Date(permit.from).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} - {new Date(permit.to).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
                                    </div>
                                    <button onClick={() => handleDelete(permit.id)} className="text-red-500 hover:text-red-700">
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    </div>
    );
};

const SitaContent = () => {
    const [laptops, setLaptops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isConfiscateModalOpen, setIsConfiscateModalOpen] = useState(false);
    const [selectedLaptop, setSelectedLaptop] = useState(null);
    const [reason, setReason] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedClass, setSelectedClass] = useState('');
    const [kelasList, setKelasList] = useState([]);
    const [returningLaptopId, setReturningLaptopId] = useState(null);
    
    const fetchLaptopsAndClasses = async () => {
        setLoading(true);
        try {
            const [laptopsRes, kelasRes] = await Promise.all([
                fetch('/api/laptops'),
                fetch('/api/kelas')
            ]);
            
            if (laptopsRes.ok) {
                const data = await laptopsRes.json();
                setLaptops(Array.isArray(data) ? data : []);
            } else {
                console.error('Failed to fetch laptops');
                setLaptops([]);
            }

            if (kelasRes.ok) {
                setKelasList(await kelasRes.json());
            }

        } catch (error) {
            console.error('Error fetching data:', error);
            setLaptops([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLaptopsAndClasses();
    }, []);

    const openConfiscateModal = (laptop) => {
        setSelectedLaptop(laptop);
        setIsConfiscateModalOpen(true);
        setReason('');
    };

    const closeConfiscateModal = () => {
        setSelectedLaptop(null);
        setIsConfiscateModalOpen(false);
    };

    const handleConfiscateSubmit = async (e) => {
        e.preventDefault();
        if (!reason) {
            alert('Please provide a reason for confiscation.');
            return;
        }
        setSubmitting(true);
        try {
            const res = await fetch('/api/sita', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    laptopId: selectedLaptop.id,
                    reason,
                }),
            });

            if (res.ok) {
                await fetchLaptopsAndClasses(); // Refetch to update status
                closeConfiscateModal();
            } else {
                const errorData = await res.json();
                alert(`Failed to confiscate laptop: ${errorData.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error confiscating laptop:', error);
            alert('An error occurred while confiscating the laptop.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleReturn = async (laptopId) => {
        if (!window.confirm('Are you sure you want to return this laptop?')) {
            return;
        }
        setReturningLaptopId(laptopId);
        try {
            const res = await fetch('/api/sita', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ laptopId }),
            });

            if (res.ok) {
                await fetchLaptopsAndClasses(); // Refetch to update status
            } else {
                const errorData = await res.json();
                alert(`Failed to return laptop: ${errorData.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error returning laptop:', error);
            alert('An error occurred while returning the laptop.');
        } finally {
            setReturningLaptopId(null);
        }
    };
    
    const filteredLaptops = laptops.filter(laptop => {
        const matchesClass = selectedClass ? laptop.kelas === selectedClass : true;
        const matchesSearch = searchTerm ? laptop.nama_pemilik.toLowerCase().includes(searchTerm.toLowerCase()) : true;
        return matchesClass && matchesSearch;
    });

    if (loading) {
        return <div className="text-center p-8 text-gray-500">Loading laptops...</div>;
    }

    return (
    <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Sita Laptop</h2>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                 <input 
                    type="text"
                    placeholder="Cari nama pemilik..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="md:col-span-2 p-2 border border-gray-300 rounded-lg"
                 />
                 <select 
                    value={selectedClass} 
                    onChange={e => setSelectedClass(e.target.value)} 
                    className="p-2 border border-gray-300 rounded-lg"
                >
                    <option value="">Semua Kelas</option>
                    {kelasList.map(k => <option key={k.id} value={k.nama_kelas}>{k.nama_kelas}</option>)}
                </select>
            </div>
            <div className="overflow-x-auto border border-gray-200 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pemilik</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loker</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kelas</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredLaptops.map((laptop) => (
                            <tr key={laptop.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{laptop.nama_pemilik}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{laptop.no_loker}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{laptop.kelas}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    {laptop.is_confiscated ? (
                                        <span className="py-1 px-3 rounded-full text-xs font-semibold bg-red-100 text-red-800">Disita</span>
                                    ) : (
                                        <span className="py-1 px-3 rounded-full text-xs font-semibold bg-green-100 text-green-800">Aman</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                    {laptop.is_confiscated ? (
                                        <button
                                            onClick={() => handleReturn(laptop.id)}
                                            disabled={returningLaptopId === laptop.id}
                                            className={`px-4 py-2 text-sm font-medium text-white rounded-lg shadow-sm 
                                                ${returningLaptopId === laptop.id 
                                                    ? 'bg-gray-400 cursor-not-allowed' 
                                                    : 'bg-blue-600 hover:bg-blue-700'
                                                }`
                                            }
                                        >
                                            {returningLaptopId === laptop.id ? 'Mengembalikan...' : 'Kembalikan'}
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => openConfiscateModal(laptop)}
                                            className="px-4 py-2 text-sm font-medium text-white rounded-lg shadow-sm bg-red-600 hover:bg-red-700"
                                        >
                                            Sita
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* Confiscate Modal */}
        {isConfiscateModalOpen && selectedLaptop && (
             <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg">
                     <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-gray-800">Sita Laptop: {selectedLaptop.nama_pemilik}</h3>
                        <button onClick={closeConfiscateModal} className="text-gray-400 hover:bg-gray-100 rounded-lg p-1"><XIcon className="w-6 h-6" /></button>
                    </div>
                    <form onSubmit={handleConfiscateSubmit}>
                        <div className="space-y-4">
                            <p>No Loker: <span className="font-semibold">{selectedLaptop.no_loker}</span></p>
                            <p>Kelas: <span className="font-semibold">{selectedLaptop.kelas}</span></p>
                            <textarea 
                                value={reason} 
                                onChange={(e) => setReason(e.target.value)} 
                                placeholder="Alasan penyitaan..." 
                                className="w-full p-2 border border-gray-300 rounded-lg h-28" 
                                required 
                            />
                        </div>
                        <div className="flex justify-end gap-3 pt-6">
                             <button type="button" onClick={closeConfiscateModal} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200" disabled={submitting}>
                                 Batal
                             </button>
                            <button type="submit" className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700" disabled={submitting}>
                                {submitting ? 'Menyimpan...' : 'Konfirmasi Sita'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}
    </div>
    );
};

const BelumMengumpulkanContent = () => {
    const [laptops, setLaptops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedClass, setSelectedClass] = useState('');
    const [kelasList, setKelasList] = useState([]);
    const [confiscatingLaptopId, setConfiscatingLaptopId] = useState(null);
    const [isConfiscatingAll, setIsConfiscatingAll] = useState(false);

    const fetchLaptops = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/laptops/belum-mengumpulkan');
            if (res.ok) {
                const data = await res.json();
                setLaptops(Array.isArray(data) ? data : []);
            } else {
                console.error('Failed to fetch laptops');
                setLaptops([]);
            }
        } catch (error) {
            console.error('Error fetching laptops:', error);
            setLaptops([]);
        } finally {
            setLoading(false);
        }
    };
    
    const fetchKelas = async () => {
        try {
            const res = await fetch('/api/kelas');
            if (res.ok) {
                setKelasList(await res.json());
            }
        } catch (error) {
            console.error('Error fetching kelas:', error);
        }
    
    }

    useEffect(() => {
        fetchLaptops();
        fetchKelas();
    }, []);

    const handleConfiscate = async (laptopId) => {
        if (!window.confirm('Are you sure you want to confiscate this laptop?')) {
            return;
        }
        setConfiscatingLaptopId(laptopId);
        try {
            const res = await fetch('/api/sita', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    laptopId,
                    reason: 'Tidak mengumpulkan laptop pada waktunya',
                }),
            });

            if (res.ok) {
                await fetchLaptops(); // Refetch to update list
            } else {
                const errorData = await res.json();
                alert(`Failed to confiscate laptop: ${errorData.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error confiscating laptop:', error);
            alert('An error occurred while confiscating the laptop.');
        } finally {
            setConfiscatingLaptopId(null);
        }
    };

    const handleConfiscateAll = async () => {
        if (filteredLaptops.length === 0) {
            alert('Tidak ada laptop untuk disita.');
            return;
        }

        if (!window.confirm(`Are you sure you want to confiscate all ${filteredLaptops.length} laptops?`)) {
            return;
        }

        setIsConfiscatingAll(true);
        const laptopIds = filteredLaptops.map(l => l.id);
        
        try {
            const res = await fetch('/api/sita', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    laptopIds, // Send an array of IDs
                    reason: 'Tidak mengumpulkan laptop pada waktunya',
                }),
            });

            if (res.ok) {
                await fetchLaptops(); // Refetch to update list
            } else {
                const errorData = await res.json();
                alert(`Failed to confiscate laptops: ${errorData.error || 'Unknown error'}`);
            }
        } catch (error) {
            console.error('Error confiscating laptops:', error);
            alert('An error occurred while confiscating the laptops.');
        } finally {
            setIsConfiscatingAll(false);
        }
    };

    const filteredLaptops = laptops.filter(laptop => {
        const matchesClass = selectedClass ? laptop.kelas === selectedClass : true;
        const matchesSearch = searchTerm ? laptop.nama_pemilik.toLowerCase().includes(searchTerm.toLowerCase()) : true;
        return matchesClass && matchesSearch;
    });

    if (loading) {
        return <div className="text-center p-8 text-gray-500">Loading laptops...</div>;
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Laptop Belum Dikembalikan</h2>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                     <input 
                        type="text"
                        placeholder="Cari nama pemilik..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="md:col-span-2 p-2 border border-gray-300 rounded-lg"
                     />
                     <select 
                        value={selectedClass} 
                        onChange={e => setSelectedClass(e.target.value)} 
                        className="p-2 border border-gray-300 rounded-lg"
                    >
                        <option value="">Semua Kelas</option>
                        {kelasList.map(k => <option key={k.id} value={k.nama_kelas}>{k.nama_kelas}</option>)}
                    </select>
                </div>
                <div className="flex justify-end mb-4">
                    <button
                        onClick={handleConfiscateAll}
                        disabled={isConfiscatingAll || filteredLaptops.length === 0}
                        className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg shadow-sm hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {isConfiscatingAll ? 'Menyita Semua...' : 'Sita Semua'}
                    </button>
                </div>
                <div className="overflow-x-auto border border-gray-200 rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pemilik</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loker</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kelas</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredLaptops.map((laptop) => (
                                <tr key={laptop.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{laptop.nama_pemilik}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{laptop.no_loker}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{laptop.kelas}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                                        {laptop.is_confiscated ? (
                                            <span className="py-1 px-3 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                                                Laptop sudah disita
                                            </span>
                                        ) : (
                                            <button
                                                onClick={() => handleConfiscate(laptop.id)}
                                                disabled={confiscatingLaptopId === laptop.id || isConfiscatingAll}
                                                className={`px-4 py-2 text-sm font-medium text-white rounded-lg shadow-sm 
                                                    ${confiscatingLaptopId === laptop.id 
                                                        ? 'bg-gray-400 cursor-not-allowed' 
                                                        : 'bg-red-600 hover:bg-red-700'
                                                    }`
                                                }
                                            >
                                                {confiscatingLaptopId === laptop.id ? 'Menyita...' : 'Sita'}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const contentMap = {
    'Overview': <OverviewContent />,
    'Absensi': <AbsensiContent />,
    'BelumMengumpulkan': <BelumMengumpulkanContent />,
    'Perizinan': <PerizinanContent />,
    'Sita': <SitaContent />,
};


export default function PendataanPage() {
  const [activeTab, setActiveTab] = useState('Overview');

  return (
    <div className="p-6 min-h-screen text-gray-900 bg-gray-50">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Pendataan Laptop</h1>

      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-6" aria-label="Tabs">
          {tabs.map((tab) => {
            const isActive = tab.component === activeTab;
            const Icon = tab.icon;
            return (
                <button
                    key={tab.name}
                    onClick={() => setActiveTab(tab.component)}
                    className={`group inline-flex items-center gap-2 py-3 px-1 border-b-2 font-medium text-sm transition-colors
                        ${
                            isActive
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }
                    `}
                >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-gray-500 group-hover:text-gray-700'}`} />
                    {tab.name}
                </button>
            )
          })}
        </nav>
      </div>

      <div>
        {contentMap[activeTab]}
      </div>
    </div>
  );
}