'use client';

import { useState, useEffect } from 'react';

// --- ICONS (reused from other pages for consistency) ---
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

// --- USER FORM ---
function UserForm({ initialData = null, onSubmit, onClose, isEdit = false }) {
    const [formData, setFormData] = useState({
        username: initialData?.username || '',
        password: '',
        role: initialData?.role || 'Petugas'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!formData.username || (!isEdit && !formData.password) || !formData.role) {
            setError('All fields are required.');
            return;
        }

        setLoading(true);
        const url = isEdit ? `/api/users/${initialData.id}` : '/api/users';
        const method = isEdit ? 'PUT' : 'POST';
        
        // For edits, we might not send the password if it's not being changed
        const body = isEdit 
            ? { username: formData.username, role: formData.role } 
            : formData;


        try {
            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (res.ok) {
                const data = await res.json();
                onSubmit(data.user); 
                onClose();
            } else {
                const data = await res.json();
                setError(data.error || 'Operation failed');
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <input name="username" type="text" value={formData.username} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-black" />
            </div>
            {!isEdit && (
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <input name="password" type="password" value={formData.password} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-black" />
                </div>
            )}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select name="role" value={formData.role} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-black">
                    <option>Petugas</option>
                    <option>Admin</option>
                    <option>Supervisor</option>
                </select>
            </div>
            
            {error && <p className="text-red-500 text-sm bg-red-50 p-2 rounded">{error}</p>}

            <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={onClose} className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                <button type="submit" disabled={loading} className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50">
                    {loading ? 'Saving...' : (isEdit ? 'Update User' : 'Add User')}
                </button>
            </div>
        </form>
    );
}

// --- MAIN PAGE ---
export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [modalType, setModalType] = useState(null); // 'add', 'edit', 'delete'
  const [selectedUser, setSelectedUser] = useState(null);

  async function fetchUsers() {
    setLoading(true);
    try {
        const res = await fetch('/api/users');
        if (res.ok) {
            const data = await res.json();
            const list = Array.isArray(data.users) ? data.users : [];
            setUsers(list);
            setFilteredUsers(list);
        } else {
            setUsers([]);
        }
    } catch(e) { console.error(e); } 
    finally { setLoading(false); }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const lowerQuery = searchQuery.toLowerCase();
    const filtered = users.filter(user => 
        user.username?.toLowerCase().includes(lowerQuery) || 
        user.role?.toLowerCase().includes(lowerQuery)
    );
    setFilteredUsers(filtered);
  }, [searchQuery, users]);

  const handleSuccess = (user) => {
      fetchUsers();
  };
  
  const handleDeleteConfirm = async () => {
      if (!selectedUser) return;
      
      const res = await fetch(`/api/users/${selectedUser.id}`, { method: 'DELETE' });
      if (res.ok) {
          setUsers(users.filter(u => u.id !== selectedUser.id));
          closeModal();
      } else {
          alert("Failed to delete user");
      }
  };

  const openModal = (type, data = null) => {
      setModalType(type);
      setSelectedUser(data);
  };

  const closeModal = () => {
      setModalType(null);
      setSelectedUser(null);
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
        case 'Admin': return 'bg-red-100 text-red-800';
        case 'Supervisor': return 'bg-yellow-100 text-yellow-800';
        case 'Petugas': return 'bg-blue-100 text-blue-800';
        default: return 'bg-gray-100 text-gray-800';
    }
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
            <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
            <p className="text-gray-500 text-sm mt-1">Total {users.length} users.</p>
        </div>
        <div className="flex gap-3">
            <button onClick={() => openModal('add')} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm">
                <PlusIcon /> Add User
            </button>
        </div>
      </div>

      <div className="mb-6 relative max-w-md">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <SearchIcon />
        </div>
        <input 
            type="text" 
            placeholder="Search by username or role..." 
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-150 ease-in-out text-black"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
            <div className="p-12 text-center text-gray-500">Loading data...</div>
        ) : filteredUsers.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
                <p>No users found.</p>
            </div>
        ) : (
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Username</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Created At</th>
                            <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.username}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <span className={`py-1 px-2 rounded-md text-xs font-bold ${getRoleBadgeColor(user.role)}`}>{user.role}</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(user.created_at).toLocaleDateString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => openModal('edit', user)} className="text-indigo-600 hover:text-indigo-900 mr-3 p-1 hover:bg-indigo-50 rounded">
                                        <PencilIcon />
                                    </button>
                                    <button onClick={() => openModal('delete', user)} className="text-red-600 hover:text-red-900 p-1 hover:bg-red-50 rounded">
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
      <Modal isOpen={modalType === 'add'} onClose={closeModal} title="Add New User">
        <UserForm onSubmit={handleSuccess} onClose={closeModal} />
      </Modal>

      <Modal isOpen={modalType === 'edit'} onClose={closeModal} title="Edit User">
        <UserForm isEdit={true} initialData={selectedUser} onSubmit={handleSuccess} onClose={closeModal} />
      </Modal>

      <Modal isOpen={modalType === 'delete'} onClose={closeModal} title="Confirm Deletion">
         <div className="space-y-4">
            <p className="text-gray-600">
                Are you sure you want to delete the user <span className="font-bold text-gray-900">{selectedUser?.username}</span>? This action cannot be undone.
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