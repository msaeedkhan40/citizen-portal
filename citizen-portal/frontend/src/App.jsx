import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  Search, 
  Edit3, 
  Trash2, 
  Plus, 
  AlertCircle, 
  MapPin, 
  Calendar, 
  RefreshCw, 
  X,
  CheckCircle2
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || (
  window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:5000/api/citizens'
    : '/api/citizens'
);

function App() {
  // Navigation & UI States
  const [activeTab, setActiveTab] = useState('dashboard');
  const [citizens, setCitizens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    city: '',
    cnic: ''
  });
  const [editingId, setEditingId] = useState(null);

  // Fetch Citizens on Load
  useEffect(() => {
    fetchCitizens();
  }, []);

  const fetchCitizens = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(API_URL);
      setCitizens(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch citizen records. Make sure the backend service is running.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Form Inputs
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Input Validation
  const validateForm = () => {
    if (!formData.name.trim()) return 'Name is required';
    if (!formData.age || isNaN(formData.age) || Number(formData.age) < 0) return 'Age must be a valid positive number';
    if (!formData.city.trim()) return 'City is required';
    
    // Pakistani CNIC format (xxxxx-xxxxxxx-x) or exactly 13 digits
    const cnicRegex = /^[0-9]{5}-[0-9]{7}-[0-9]{1}$|^[0-9]{13}$/;
    if (!cnicRegex.test(formData.cnic)) {
      return 'Invalid CNIC format. Use xxxxx-xxxxxxx-x or 13 digits.';
    }
    
    return null;
  };

  // Create / Update Record
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (editingId) {
        // Update record
        const response = await axios.put(`${API_URL}/${editingId}`, formData);
        setSuccess('Citizen record updated successfully!');
        setCitizens(citizens.map(c => c._id === editingId ? response.data : c));
        setEditingId(null);
      } else {
        // Create record
        const response = await axios.post(API_URL, formData);
        setSuccess('Citizen record added successfully!');
        setCitizens([response.data, ...citizens]);
      }
      
      // Reset Form & Switch Tab
      setFormData({ name: '', age: '', city: '', cnic: '' });
      setActiveTab('view');
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('An error occurred while saving the record.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Trigger Edit Mode
  const startEdit = (citizen) => {
    setEditingId(citizen._id);
    setFormData({
      name: citizen.name,
      age: citizen.age,
      city: citizen.city,
      cnic: citizen.cnic
    });
    setError(null);
    setSuccess(null);
    setActiveTab('add'); // Redirect to form
  };

  // Cancel Edit Mode
  const cancelEdit = () => {
    setEditingId(null);
    setFormData({ name: '', age: '', city: '', cnic: '' });
    setActiveTab('view');
  };

  // Delete Record
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      await axios.delete(`${API_URL}/${id}`);
      setSuccess('Citizen record deleted successfully!');
      setCitizens(citizens.filter(c => c._id !== id));
    } catch (err) {
      console.error(err);
      setError('Failed to delete the record.');
    } finally {
      setLoading(false);
    }
  };

  // Filter Citizens by search term
  const filteredCitizens = citizens.filter(citizen => {
    const term = searchTerm.toLowerCase();
    return (
      citizen.name.toLowerCase().includes(term) ||
      citizen.city.toLowerCase().includes(term) ||
      citizen.cnic.includes(term)
    );
  });

  // Calculate Dashboard Statistics
  const totalRecords = citizens.length;
  const averageAge = totalRecords > 0 
    ? Math.round(citizens.reduce((sum, c) => sum + Number(c.age), 0) / totalRecords) 
    : 0;
  
  const uniqueCities = [...new Set(citizens.map(c => c.city.toLowerCase()))].length;

  return (
    <div className="app-container">
      {/* Navigation Header */}
      <header className="app-header">
        <div className="brand-section">
          <span className="brand-logo">🏛️</span>
          <div>
            <h1>Citizen Portal</h1>
            <p style={{ fontSize: '0.85rem' }}>Cloud-Native CRUD System</p>
          </div>
        </div>
        
        <nav className="nav-tabs">
          <button 
            className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => { setActiveTab('dashboard'); setError(null); setSuccess(null); }}
          >
            <LayoutDashboard size={16} />
            Dashboard
          </button>
          <button 
            className={`nav-tab ${activeTab === 'view' ? 'active' : ''}`}
            onClick={() => { setActiveTab('view'); setError(null); setSuccess(null); }}
          >
            <Users size={16} />
            View Records
          </button>
          <button 
            className={`nav-tab ${activeTab === 'add' ? 'active' : ''}`}
            onClick={() => { setActiveTab('add'); setError(null); setSuccess(null); }}
          >
            <UserPlus size={16} />
            {editingId ? 'Edit Citizen' : 'Add Citizen'}
          </button>
        </nav>
      </header>

      {/* Main Content Pane */}
      <main className="main-content">
        
        {/* Success/Error Alerts */}
        {error && (
          <div className="alert-banner error">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
            <button className="alert-close" onClick={() => setError(null)}>
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className="alert-banner success">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle2 size={18} />
              <span>{success}</span>
            </div>
            <button className="alert-close" onClick={() => setSuccess(null)}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* LOADING SPINNER */}
        {loading && citizens.length === 0 && (
          <div className="spinner-wrapper">
            <div className="spinner"></div>
          </div>
        )}

        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="dashboard-view">
            {/* Stats Cards */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon primary">
                  <Users size={24} />
                </div>
                <div className="stat-info">
                  <span className="stat-label">Total Citizens</span>
                  <span className="stat-value">{totalRecords}</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon success">
                  <Calendar size={24} />
                </div>
                <div className="stat-info">
                  <span className="stat-label">Average Age</span>
                  <span className="stat-value">{averageAge} <span style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>years</span></span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon warning">
                  <MapPin size={24} />
                </div>
                <div className="stat-info">
                  <span className="stat-label">Active Cities</span>
                  <span className="stat-value">{uniqueCities}</span>
                </div>
              </div>
            </div>

            {/* Quick Overview Welcome Panel */}
            <div className="glass-panel">
              <h2 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Welcome to Citizen Portal
              </h2>
              <p style={{ marginBottom: '1.5rem' }}>
                This is a cloud-native 3-tier microservices application running a React frontend, Node.js API gateway, and MongoDB database. Add, manage, and view citizen records from this simple portal dashboard.
              </p>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={() => setActiveTab('add')}>
                  <Plus size={16} />
                  Add New Citizen
                </button>
                <button className="btn btn-secondary" onClick={() => { fetchCitizens(); setSuccess('Records reloaded!'); }}>
                  <RefreshCw size={16} />
                  Refresh Connection
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VIEW RECORDS TAB */}
        {activeTab === 'view' && (
          <div className="glass-panel">
            <div className="table-header-control">
              <h2>Citizen Database Registry</h2>
              <div className="search-wrapper">
                <Search size={16} className="search-icon" />
                <input 
                  type="text" 
                  placeholder="Search by name, CNIC, or city..." 
                  className="form-input search-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {filteredCitizens.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📂</div>
                <h3>No Records Found</h3>
                <p>No citizen records match your query. Add a new record to get started!</p>
                <button className="btn btn-primary" onClick={() => setActiveTab('add')}>
                  <Plus size={16} /> Add Citizen
                </button>
              </div>
            ) : (
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Full Name</th>
                      <th>Age</th>
                      <th>City</th>
                      <th>CNIC Number</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCitizens.map((citizen) => (
                      <tr key={citizen._id}>
                        <td style={{ fontWeight: '500' }}>{citizen.name}</td>
                        <td>{citizen.age}</td>
                        <td>
                          <span className="city-badge">{citizen.city}</span>
                        </td>
                        <td>
                          <span className="cnic-badge">{citizen.cnic}</span>
                        </td>
                        <td>
                          <div className="action-cell">
                            <button 
                              className="btn-icon edit" 
                              title="Edit Record"
                              onClick={() => startEdit(citizen)}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button 
                              className="btn-icon delete" 
                              title="Delete Record"
                              onClick={() => handleDelete(citizen._id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ADD / EDIT CITIZEN TAB */}
        {activeTab === 'add' && (
          <div className="glass-panel">
            <h2 className="form-title">
              {editingId ? 'Modify Citizen Record' : 'Register New Citizen'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input 
                    type="text" 
                    name="name" 
                    className="form-input" 
                    placeholder="Enter full name" 
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Age</label>
                  <input 
                    type="number" 
                    name="age" 
                    className="form-input" 
                    placeholder="Enter age" 
                    value={formData.age}
                    onChange={handleInputChange}
                    required
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">City</label>
                  <input 
                    type="text" 
                    name="city" 
                    className="form-input" 
                    placeholder="Enter city" 
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">CNIC Number</label>
                  <input 
                    type="text" 
                    name="cnic" 
                    className="form-input" 
                    placeholder="e.g. 12345-6789012-3" 
                    value={formData.cnic}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-actions">
                {editingId && (
                  <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
                    Cancel
                  </button>
                )}
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {editingId ? 'Save Changes' : 'Register Citizen'}
                </button>
              </div>
            </form>
          </div>
        )}

      </main>

      {/* Footer Branding */}
      <footer className="app-footer">
        <p>&copy; {new Date().getFullYear()} Citizen Portal. Built with Cloud-Native Microservices (React, Node, MongoDB, Docker, K8s).</p>
      </footer>
    </div>
  );
}

export default App;
