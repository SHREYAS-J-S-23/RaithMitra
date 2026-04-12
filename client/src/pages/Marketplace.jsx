import React, { useEffect, useMemo, useState } from 'react';
import { IndianRupee, MapPin, Phone, ShoppingCart, Sprout, Tractor, MessageCircle, Loader, AlertCircle, CheckCircle, X } from 'lucide-react';
import { motion } from 'framer-motion';

// Sell listings data (existing)
const SELL_LISTINGS = [
  {
    id: 1,
    crop: 'Tomato',
    quantity: '20 qtl',
    price: 2100,
    state: 'Karnataka',
    district: 'Mysuru',
    farmer: 'Ravi Gowda',
    contact: '+91 98765 90001',
  },
  {
    id: 2,
    crop: 'Rice',
    quantity: '35 qtl',
    price: 2480,
    state: 'Karnataka',
    district: 'Mandya',
    farmer: 'Mahesh B',
    contact: '+91 98765 90002',
  },
  {
    id: 3,
    crop: 'Onion',
    quantity: '15 qtl',
    price: 1860,
    state: 'Karnataka',
    district: 'Hubballi',
    farmer: 'Lakshmi Hegde',
    contact: '+91 98765 90003',
  },
  {
    id: 4,
    crop: 'Tomato',
    quantity: '18 qtl',
    price: 2050,
    state: 'Maharashtra',
    district: 'Nashik',
    farmer: 'Suresh Patil',
    contact: '+91 98765 90004',
  },
  {
    id: 5,
    crop: 'Rice',
    quantity: '28 qtl',
    price: 2420,
    state: 'Tamil Nadu',
    district: 'Thanjavur',
    farmer: 'Murugan K',
    contact: '+91 98765 90005',
  },
  {
    id: 6,
    crop: 'Onion',
    quantity: '22 qtl',
    price: 1790,
    state: 'Madhya Pradesh',
    district: 'Indore',
    farmer: 'Ramesh Solanki',
    contact: '+91 98765 90006',
  },
  {
    id: 7,
    crop: 'Rice',
    quantity: '30 qtl',
    price: 2390,
    state: 'Punjab',
    district: 'Ludhiana',
    farmer: 'Harpreet Singh',
    contact: '+91 98765 90007',
  },
  {
    id: 8,
    crop: 'Tomato',
    quantity: '16 qtl',
    price: 2120,
    state: 'Telangana',
    district: 'Warangal',
    farmer: 'Anitha Reddy',
    contact: '+91 98765 90008',
  },
  {
    id: 9,
    crop: 'Onion',
    quantity: '19 qtl',
    price: 1880,
    state: 'Uttar Pradesh',
    district: 'Kanpur',
    farmer: 'Vivek Yadav',
    contact: '+91 98765 90009',
  },
  {
    id: 10,
    crop: 'Rice',
    quantity: '26 qtl',
    price: 2360,
    state: 'West Bengal',
    district: 'Bardhaman',
    farmer: 'Arup Das',
    contact: '+91 98765 90010',
  },
  {
    id: 11,
    crop: 'Tomato',
    quantity: '24 qtl',
    price: 2080,
    state: 'Andhra Pradesh',
    district: 'Guntur',
    farmer: 'Kiran Kumar',
    contact: '+91 98765 90011',
  },
  {
    id: 12,
    crop: 'Rice',
    quantity: '32 qtl',
    price: 2410,
    state: 'Odisha',
    district: 'Cuttack',
    farmer: 'Pradeep Nayak',
    contact: '+91 98765 90012',
  },
  {
    id: 13,
    crop: 'Onion',
    quantity: '17 qtl',
    price: 1830,
    state: 'Gujarat',
    district: 'Ahmedabad',
    farmer: 'Bhavesh Patel',
    contact: '+91 98765 90013',
  },
  {
    id: 14,
    crop: 'Tomato',
    quantity: '21 qtl',
    price: 2140,
    state: 'Rajasthan',
    district: 'Kota',
    farmer: 'Mohan Lal',
    contact: '+91 98765 90014',
  },
  {
    id: 15,
    crop: 'Rice',
    quantity: '27 qtl',
    price: 2370,
    state: 'Bihar',
    district: 'Patna',
    farmer: 'Rakesh Kumar',
    contact: '+91 98765 90015',
  },
];

// Buy pesticides data (existing)
const BUY_PESTICIDES = [
  {
    id: 1,
    name: 'Neem Guard Bio',
    forCrop: 'Vegetables',
    price: 540,
    shop: 'Agro Care Store',
    district: 'Mysuru',
    contact: '+91 98765 70001',
  },
  {
    id: 2,
    name: 'Shield Pro Insect',
    forCrop: 'Rice',
    price: 690,
    shop: 'Kisan Input Center',
    district: 'Mandya',
    contact: '+91 98765 70002',
  },
  {
    id: 3,
    name: 'Fungi Stop Plus',
    forCrop: 'Onion, Chilli',
    price: 610,
    shop: 'Green Leaf Agro',
    district: 'Belagavi',
    contact: '+91 98765 70003',
  },
  {
    id: 4,
    name: 'Crop Safe Max',
    forCrop: 'Tomato, Chilli',
    price: 720,
    shop: 'Farm Guard Inputs',
    district: 'Nashik',
    contact: '+91 98765 70004',
  },
  {
    id: 5,
    name: 'Pest Shield Gold',
    forCrop: 'Rice, Wheat',
    price: 680,
    shop: 'Kisan Mart',
    district: 'Ludhiana',
    contact: '+91 98765 70005',
  },
  {
    id: 6,
    name: 'Leaf Protect Bio',
    forCrop: 'Onion, Vegetables',
    price: 590,
    shop: 'Green Basket Agro',
    district: 'Indore',
    contact: '+91 98765 70006',
  },
  {
    id: 7,
    name: 'Root Care Plus',
    forCrop: 'Rice, Tomato',
    price: 650,
    shop: 'Agri Support Point',
    district: 'Guntur',
    contact: '+91 98765 70007',
  },
];

const API_BASE_URL = 'http://localhost:3001/api';

const Marketplace = () => {
  const [mode, setMode] = useState('buy');
  const [cropType, setCropType] = useState('All Crops');
  const [selectedState, setSelectedState] = useState('All States');

  // Farmer sell requests state
  const [farmerListings, setFarmerListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [farmerSearchCrop, setFarmerSearchCrop] = useState('All Crops');
  const [farmerSearchLocation, setFarmerSearchLocation] = useState('All Locations');
  const [availableCrops, setAvailableCrops] = useState([]);
  const [availableLocations, setAvailableLocations] = useState([]);
  const [loadingListings, setLoadingListings] = useState(false);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    vendorName: '',
    cropName: '',
    quantity: '',
    location: '',
    phone: '',
    unit: 'qtl',
    description: ''
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const stateOptions = useMemo(() => {
    const states = Array.from(new Set(SELL_LISTINGS.map((item) => item.state)));
    return ['All States', ...states];
  }, []);

  const visibleSell = useMemo(() => {
    return SELL_LISTINGS.filter((item) => {
      const cropMatch = cropType === 'All Crops' || item.crop === cropType;
      const stateMatch = selectedState === 'All States' || item.state === selectedState;
      return cropMatch && stateMatch;
    });
  }, [cropType, selectedState]);

  // Fetch farmer sell listings
  const fetchFarmerListings = async () => {
    setLoadingListings(true);
    try {
      const response = await fetch(`${API_BASE_URL}/vendor-requests`);
      const result = await response.json();
      if (result.success) {
        setFarmerListings(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching farmer listings:', error);
    } finally {
      setLoadingListings(false);
    }
  };

  // Fetch available crops and locations
  const fetchFilters = async () => {
    try {
      const [cropsRes, locationsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/vendor-requests/crops/list`),
        fetch(`${API_BASE_URL}/vendor-requests/locations/list`)
      ]);

      const cropsResult = await cropsRes.json();
      const locationsResult = await locationsRes.json();

      if (cropsResult.success) {
        setAvailableCrops(['All Crops', ...cropsResult.data]);
      }
      if (locationsResult.success) {
        setAvailableLocations(['All Locations', ...locationsResult.data]);
      }
    } catch (error) {
      console.error('Error fetching filters:', error);
    }
  };

  // Initial fetch
  useEffect(() => {
    if (mode === 'sell-requests') {
      fetchFarmerListings();
      fetchFilters();
    }
  }, [mode]);

  // Filter farmer listings
  useEffect(() => {
    let filtered = farmerListings;

    if (farmerSearchCrop !== 'All Crops') {
      filtered = filtered.filter((listing) =>
        listing.cropName.toLowerCase().includes(farmerSearchCrop.toLowerCase())
      );
    }

    if (farmerSearchLocation !== 'All Locations') {
      filtered = filtered.filter((listing) =>
        listing.location.toLowerCase().includes(farmerSearchLocation.toLowerCase())
      );
    }

    setFilteredListings(filtered);
    setCurrentPage(1);
  }, [farmerListings, farmerSearchCrop, farmerSearchLocation]);

  // Pagination
  const paginatedListings = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredListings.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredListings, currentPage]);

  const totalPages = Math.ceil(filteredListings.length / itemsPerPage);

  // Handle form submission
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    // Validation
    if (!formData.vendorName.trim()) {
      setFormError('Farmer name is required');
      return;
    }
    if (!formData.cropName.trim()) {
      setFormError('Crop name is required');
      return;
    }
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      setFormError('Quantity must be greater than 0');
      return;
    }
    if (!formData.location.trim()) {
      setFormError('Location is required');
      return;
    }
    if (!formData.phone.trim() || formData.phone.replace(/\s+/g, '').length !== 10) {
      setFormError('Phone number must be 10 digits');
      return;
    }

    setFormLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/vendor-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          vendorName: formData.vendorName.trim(),
          cropName: formData.cropName.trim(),
          quantity: parseFloat(formData.quantity),
          location: formData.location.trim(),
          phone: formData.phone.replace(/\s+/g, ''),
          unit: formData.unit,
          description: formData.description.trim()
        })
      });

      const result = await response.json();

      if (result.success) {
        setFormSuccess('Request Posted Successfully! 🎉');
        setFormData({
          vendorName: '',
          cropName: '',
          quantity: '',
          location: '',
          phone: '',
          unit: 'qtl',
          description: ''
        });

        // Refresh farmer listings
        setTimeout(() => {
          fetchFarmerListings();
          setShowForm(false);
        }, 1500);
      } else {
        setFormError(result.message || 'Error posting request');
      }
    } catch (error) {
      setFormError('Error posting request: ' + error.message);
      console.error('Form submission error:', error);
    } finally {
      setFormLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRefresh = () => {
    fetchFarmerListings();
  };

  const formatPhoneForCall = (phone) => {
    return phone.replace(/\s+/g, '');
  };

  const formatPhoneForWhatsApp = (phone) => {
    return phone.replace(/\D/g, '');
  };

  return (
    <section className="space-y-5 pb-mobile">
      {/* Header */}
      <div className="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-lime-50 p-5">
        <h1 className="text-2xl font-bold text-slate-900">Farmer Marketplace</h1>
        <p className="mt-1 text-sm text-slate-600">Buy inputs or find farmer sell listings.</p>

        {/* Mode switcher */}
        <div className="mt-4 flex w-full max-w-2xl gap-2 rounded-2xl border border-emerald-200 bg-white p-2">
          <button
            onClick={() => setMode('buy')}
            className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              mode === 'buy' ? 'bg-lime-600 text-white' : 'text-slate-700 hover:bg-lime-50'
            }`}
          >
            <ShoppingCart className="mr-1.5 inline h-4 w-4" />
            Buy
          </button>
          <button
            onClick={() => setMode('sell-requests')}
            className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              mode === 'sell-requests' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-blue-50'
            }`}
          >
            <MessageCircle className="mr-1.5 inline h-4 w-4" />
            Sell Requests
          </button>
        </div>
      </div>

      {/* Buy Mode */}
      {mode === 'buy' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {BUY_PESTICIDES.map((item) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-lime-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-lime-700">Buy Pesticide</p>
              <h3 className="mt-1 text-xl font-bold text-slate-900">{item.name}</h3>
              <div className="mt-3 space-y-2 text-sm text-slate-700">
                <p>
                  For Crop: <span className="font-semibold">{item.forCrop}</span>
                </p>
                <p>
                  <IndianRupee className="mr-1 inline h-4 w-4 text-lime-600" />
                  Price: <span className="font-semibold">{item.price}</span>
                </p>
                <p>
                  <MapPin className="mr-1 inline h-4 w-4 text-lime-600" />
                  {item.district}
                </p>
                <p className="font-medium">{item.shop}</p>
              </div>
              <div className="mt-4 flex gap-2">
                <a
                  href={`tel:${formatPhoneForCall(item.contact)}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-lime-600 px-3 py-2 text-sm font-semibold text-white hover:bg-lime-700 transition"
                >
                  <Phone className="h-4 w-4" />
                  Call
                </a>
                <a
                  href={`https://wa.me/${formatPhoneForWhatsApp(item.contact)}?text=Hello, I want to buy ${item.name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700 transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Sell Requests Mode */}
      {mode === 'sell-requests' && (
        <>
          {/* Filters and Post Button */}
          <div className="rounded-2xl border border-blue-100 bg-white p-4">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Farmer Sell Requests</h2>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
                >
                  + Post Listing
                </button>
              </div>

              {/* Filters */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <label className="text-sm font-medium text-slate-700">
                  Crop Name
                  <select
                    value={farmerSearchCrop}
                    onChange={(e) => setFarmerSearchCrop(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-blue-100 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {availableCrops.map((crop) => (
                      <option key={crop}>{crop}</option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Location
                  <select
                    value={farmerSearchLocation}
                    onChange={(e) => setFarmerSearchLocation(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-blue-100 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {availableLocations.map((location) => (
                      <option key={location}>{location}</option>
                    ))}
                  </select>
                </label>
                <button
                  onClick={handleRefresh}
                  className="self-end rounded-xl border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 transition"
                >
                  Refresh
                </button>
              </div>
            </div>
          </div>

          {/* Post Form */}
          {showForm && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-blue-100 bg-blue-50 p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900">Post Your Sell Listing</h3>
                <button
                  onClick={() => setShowForm(false)}
                  className="text-slate-500 hover:text-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Farmer Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="vendorName"
                      value={formData.vendorName}
                      onChange={handleFormChange}
                      placeholder="Your name or farm name"
                      className="w-full rounded-xl border border-blue-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Crop Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="cropName"
                      value={formData.cropName}
                      onChange={handleFormChange}
                      placeholder="e.g., Tomato, Rice, Onion"
                      className="w-full rounded-xl border border-blue-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleFormChange}
                      placeholder="e.g., 100"
                      min="1"
                      step="1"
                      className="w-full rounded-xl border border-blue-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Unit
                    </label>
                    <select
                      name="unit"
                      value={formData.unit}
                      onChange={handleFormChange}
                      className="w-full rounded-xl border border-blue-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="qtl">Quintal (qtl)</option>
                      <option value="kg">Kilogram (kg)</option>
                      <option value="ton">Ton</option>
                      <option value="bags">Bags</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Location <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleFormChange}
                      placeholder="e.g., Mysore, Karnataka"
                      className="w-full rounded-xl border border-blue-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="10-digit phone number"
                    maxLength="10"
                    className="w-full rounded-xl border border-blue-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleFormChange}
                    placeholder="Any specific requirements or details..."
                    maxLength="500"
                    rows="3"
                    className="w-full rounded-xl border border-blue-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="mt-1 text-xs text-slate-500">{formData.description.length}/500 characters</p>
                </div>

                {/* Error message */}
                {formError && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700"
                  >
                    <AlertCircle className="h-4 w-4" />
                    {formError}
                  </motion.div>
                )}

                {/* Success message */}
                {formSuccess && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 rounded-xl bg-green-50 border border-green-200 p-3 text-sm text-green-700"
                  >
                    <CheckCircle className="h-4 w-4" />
                    {formSuccess}
                  </motion.div>
                )}

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="flex-1 inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition"
                  >
                    {formLoading ? (
                      <>
                        <Loader className="mr-1.5 h-4 w-4 animate-spin" />
                        Posting...
                      </>
                    ) : (
                      'Post Request'
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 rounded-xl border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* Farmer Sell Requests Grid */}
          {loadingListings ? (
            <div className="flex items-center justify-center rounded-2xl border border-dashed border-blue-200 bg-white p-12">
              <Loader className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-6 text-center text-sm text-slate-600">
              No farmer sell requests found. {showForm ? 'Start by posting one!' : 'Be the first to post a listing!'}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {paginatedListings.map((request) => (
                  <motion.article
                    key={request._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Farmer Selling</p>
                    <h3 className="mt-1 text-xl font-bold text-slate-900">{request.cropName}</h3>
                    <div className="mt-3 space-y-2 text-sm text-slate-700">
                      <p>
                        <Sprout className="mr-1 inline h-4 w-4 text-blue-600" />
                        Quantity: <span className="font-semibold">{request.quantity} {request.unit}</span>
                      </p>
                      <p>
                        <MapPin className="mr-1 inline h-4 w-4 text-blue-600" />
                        {request.location}
                      </p>
                      <p className="font-medium">{request.vendorName}</p>
                      {request.description && (
                        <p className="text-xs text-slate-600 italic">{request.description}</p>
                      )}
                      <p className="text-xs text-slate-500 pt-1">📅 {request.timeAgo}</p>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <a
                        href={`tel:${formatPhoneForCall(request.phone)}`}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition"
                      >
                        <Phone className="h-4 w-4" />
                        Call
                      </a>
                      <a
                        href={`https://wa.me/${formatPhoneForWhatsApp(request.phone)}?text=Hello, I'm interested in your ${request.cropName}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700 transition"
                      >
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp
                      </a>
                    </div>
                  </motion.article>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="rounded-lg border border-blue-200 px-3 py-1.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                        currentPage === page
                          ? 'bg-blue-600 text-white'
                          : 'border border-blue-200 text-blue-600 hover:bg-blue-50'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-blue-200 px-3 py-1.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
};

export default Marketplace;
