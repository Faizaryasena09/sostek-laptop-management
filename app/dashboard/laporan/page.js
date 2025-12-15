'use client';

import { useState, useEffect, useMemo } from 'react';

// --- ICONS ---
const CheckIcon = ({ className }) => <svg className={className} stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><path d="M20 6 9 17l-5-5"></path></svg>;
const XIcon = ({ className }) => <svg className={className} stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;

const EventTypeBadge = ({ type }) => {
    let color = 'bg-gray-100 text-gray-800'; // Default
    if (type === 'Absensi') {
        color = 'bg-blue-100 text-blue-800';
    } else if (type === 'Izin') {
        color = 'bg-yellow-100 text-yellow-800';
    } else if (type === 'Disita') {
        color = 'bg-red-100 text-red-800';
    } else if (type === 'Dikembalikan') {
        color = 'bg-green-100 text-green-800';
    }
    return <span className={`py-1 px-2 rounded-md text-xs font-semibold ${color}`}>{type}</span>;
};

const EventLog = ({ data }) => (
    <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
            <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pemilik</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kelas</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipe Event</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Detail</th>
            </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
            {data.map((event, index) => (
                <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(event.event_date).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{event.nama_pemilik}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{event.kelas}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <EventTypeBadge type={event.event_type} />
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{event.details}</td>
                </tr>
            ))}
        </tbody>
    </table>
);

const StatusGrid = ({ data, startDate, endDate }) => {
    const dates = useMemo(() => {
        const dateArray = [];
        let currentDate = new Date(startDate);
        const end = new Date(endDate);
        
        while (currentDate <= end) {
            dateArray.push(new Date(currentDate));
            currentDate.setDate(currentDate.getDate() + 1);
        }
        return dateArray;
    }, [startDate, endDate]);

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Mengumpulkan':
                return <CheckIcon className="w-5 h-5 text-green-600 mx-auto" />;
            case 'Disita':
                return <span className="font-bold text-red-600">S</span>;
            case 'Izin':
                return <span className="font-bold text-yellow-600">I</span>;
            case 'Belum Mengumpulkan':
                return <XIcon className="w-4 h-4 text-gray-400 mx-auto" />;
            default:
                return <span className="text-gray-400">-</span>;
        }
    };

    return (
        <table className="min-w-full divide-y divide-gray-200 border-collapse">
            <thead className="bg-gray-50">
                <tr>
                    <th className="sticky left-0 bg-gray-50 z-10 px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r">Pemilik</th>
                    {dates.map(date => (
                        <th key={date.toISOString()} className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                           {date.toLocaleDateString('id-ID', { day: '2-digit' })}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                {data.map((laptop) => (
                    <tr key={laptop.id} className="hover:bg-gray-50">
                        <td className="sticky left-0 bg-white hover:bg-gray-50 z-10 px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900 border-r">
                            <div>{laptop.nama_pemilik}</div>
                            <div className="text-xs text-gray-500">{laptop.kelas}</div>
                        </td>
                        {laptop.statuses && laptop.statuses.map((s, i) => (
                            <td key={i} className="px-2 py-4 text-center text-sm">
                                {getStatusIcon(s.status)}
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    );
};

const ExportData = () => {
    const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [status, setStatus] = useState('Semua');
    const [exporting, setExporting] = useState(false);

    const handleExport = async () => {
        setExporting(true);
        const params = new URLSearchParams({ startDate, endDate, status });
        try {
            const res = await fetch(`/api/laptops/export?${params.toString()}`);
            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `laporan_${startDate}_${endDate}_${status}.xlsx`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
            } else {
                const error = await res.json();
                alert(`Failed to export data: ${error.error}`);
            }
        } catch (error) {
            console.error('Error exporting data:', error);
            alert('An error occurred while exporting the data.');
        } finally {
            setExporting(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md mt-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Export Data Laporan</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Dari Tanggal</label>
                    <input
                        type="date"
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Hingga Tanggal</label>
                    <input
                        type="date"
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                        value={status}
                        onChange={e => setStatus(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg"
                    >
                        <option value="Semua">Semua</option>
                        <option value="Disita">Disita</option>
                        <option value="Aman">Aman</option>
                        <option value="Tidak Mengumpulkan">Tidak Mengumpulkan</option>
                    </select>
                </div>
                <div>
                    <button
                        onClick={handleExport}
                        disabled={exporting}
                        className="w-full bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                    >
                        {exporting ? 'Exporting...' : 'Export ke Excel'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default function LaporanPage() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [kelasList, setKelasList] = useState([]);
    const [viewMode, setViewMode] = useState('log'); // 'log' or 'grid'

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [classFilter, setClassFilter] = useState('');
    const [startDate, setStartDate] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() - 6);
        return d.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);

    useEffect(() => {
        const fetchKelas = async () => {
             try {
                const res = await fetch('/api/kelas');
                if (res.ok) setKelasList(await res.json());
             } catch (e) {
                console.error("Failed to fetch kelas list", e);
             }
        };
        fetchKelas();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            // This now only runs when the dependencies change, loading is handled by handleViewChange
            const params = new URLSearchParams({ startDate, endDate });
            const endpoint = viewMode === 'log' ? `/api/laptops/history?${params.toString()}` : `/api/laptops/status-grid?${params.toString()}`;
            try {
                const res = await fetch(endpoint);
                if (res.ok) {
                    const result = await res.json();
                    setData(Array.isArray(result) ? result : []);
                } else {
                    console.error('Failed to fetch data for view:', viewMode);
                    setData([]);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
                setData([]);
            } finally {
                setLoading(false);
            }
        };

        if (loading) { // Only fetch if we are in a loading state
            fetchData();
        }
    }, [startDate, endDate, viewMode, loading]);

    const handleViewChange = (mode) => {
        if (viewMode !== mode) {
            setViewMode(mode);
            setData([]); // Immediately clear old data
            setLoading(true); // Trigger loading state and re-fetch
        }
    };

    const filteredData = data.filter(item => {
        const matchesClass = classFilter ? item.kelas === classFilter : true;
        const matchesSearch = searchTerm ? item.nama_pemilik.toLowerCase().includes(searchTerm.toLowerCase()) : true;
        return matchesClass && matchesSearch;
    });
    
    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Laporan Histori Laptop</h1>

            <div className="bg-white p-6 rounded-lg shadow-md">
                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 items-end">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Cari Nama</label>
                        <input 
                            type="text"
                            placeholder="Nama pemilik..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-lg"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Kelas</label>
                        <select 
                            value={classFilter} 
                            onChange={e => setClassFilter(e.target.value)} 
                            className="w-full p-2 border border-gray-300 rounded-lg"
                        >
                            <option value="">Semua Kelas</option>
                            {kelasList.map(k => <option key={k.id} value={k.nama_kelas}>{k.nama_kelas}</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">Dari</label>
                             <input 
                                type="date"
                                value={startDate}
                                onChange={e => { setStartDate(e.target.value); setLoading(true); setData([]); }}
                                className="w-full p-2 border border-gray-300 rounded-lg"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Hingga</label>
                            <input 
                                type="date"
                                value={endDate}
                                onChange={e => { setEndDate(e.target.value); setLoading(true); setData([]); }}
                                className="w-full p-2 border border-gray-300 rounded-lg"
                            />
                        </div>
                    </div>
                </div>

                {/* View Switcher */}
                <div className="flex justify-end mb-4 border-b border-gray-200">
                    <button onClick={() => handleViewChange('log')} className={`py-2 px-4 text-sm font-medium ${viewMode === 'log' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
                        Log Event
                    </button>
                    <button onClick={() => handleViewChange('grid')} className={`py-2 px-4 text-sm font-medium ${viewMode === 'grid' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
                        Grid Absensi Harian
                    </button>
                </div>
                
                <div className="overflow-x-auto border border-gray-200 rounded-lg">
                    {loading ? (
                         <div className="text-center p-16 text-gray-500">Loading data...</div>
                    ) : viewMode === 'log' ? (
                        <EventLog data={filteredData} />
                    ) : (
                        <StatusGrid data={filteredData} startDate={startDate} endDate={endDate} />
                    )}
                </div>
                 {filteredData.length === 0 && !loading && (
                    <div className="text-center py-8 text-gray-500">
                        No data found for the selected criteria.
                    </div>
                )}
            </div>
            <ExportData />
        </div>
    );
}
