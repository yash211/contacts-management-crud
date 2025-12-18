import { useState, useCallback, useEffect } from 'react';
import { contactsAPI, ApiError } from './services/api';
import type { Contact, CreateContactRequest, ListContactsParams, PaginatedResponse } from './types/contact';

import Modal from './components/Modal';
import ContactForm from './components/ContactForm';
import ContactList from './components/ContactList';
import ContactDetails from './components/ContactDetails';
import SearchBar from './components/SearchBar';
import Pagination from './components/Pagination';
import ConfirmationDialog from './components/ConfirmationDialog';
import Toast from './components/Toast';
import type { ToastType } from './components/Toast';

function App() {
  const [nameQuery, setNameQuery] = useState('');
  const [emailQuery, setEmailQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | undefined>();
  const [viewingContact, setViewingContact] = useState<Contact | undefined>();
  const [deleteContact, setDeleteContact] = useState<Contact | undefined>();
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [refetchTrigger, setRefetchTrigger] = useState(0);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  });
  const [debouncedNameQuery, setDebouncedNameQuery] = useState('');
  const [debouncedEmailQuery, setDebouncedEmailQuery] = useState('');

  // Debounce search queries
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedNameQuery(nameQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [nameQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedEmailQuery(emailQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [emailQuery]);

  // Fetch contacts
  useEffect(() => {
    const fetchContacts = async () => {
      setLoading(true);
      setError(null);

      // Combine name and email queries
      const searchQueries: string[] = [];
      if (debouncedNameQuery.trim()) searchQueries.push(debouncedNameQuery.trim());
      if (debouncedEmailQuery.trim()) searchQueries.push(debouncedEmailQuery.trim());
      const combinedQuery = searchQueries.length > 0 ? searchQueries.join(' ') : undefined;

      const params: ListContactsParams = {
        page: currentPage,
        pageSize: 10,
        q: combinedQuery,
        sort: 'createdAt',
        order: sortOrder,
      };

      try {
        const data: PaginatedResponse<Contact> = await contactsAPI.list(params);
        setContacts(data.items);
        setPagination({
          page: data.page,
          pageSize: data.pageSize,
          total: data.total,
          totalPages: data.totalPages,
        });
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Failed to fetch contacts';
        setError(message);
        setContacts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchContacts();
  }, [debouncedNameQuery, debouncedEmailQuery, sortOrder, currentPage, refetchTrigger]);

  // Handle search input changes
  const handleNameSearch = useCallback((query: string) => {
    setNameQuery(query);
    setCurrentPage(1);
  }, []);

  const handleEmailSearch = useCallback((query: string) => {
    setEmailQuery(query);
    setCurrentPage(1);
  }, []);

  // Handle sort toggle
  const handleSortToggle = useCallback(() => {
    setSortOrder((prev) => prev === 'asc' ? 'desc' : 'asc');
    setCurrentPage(1);
  }, []);

  // Handle page change
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  // Show toast notification
  const showToast = useCallback((message: string, type: ToastType) => {
    setToast({ message, type });
  }, []);

  // Handle create contact
  const handleCreate = useCallback(() => {
    setEditingContact(undefined);
    setIsModalOpen(true);
  }, []);

  // Handle edit contact
  const handleEdit = useCallback((contact: Contact) => {
    setEditingContact(contact);
    setViewingContact(undefined);
    setIsModalOpen(true);
  }, []);

  // Handle view details
  const handleViewDetails = useCallback((contact: Contact) => {
    setViewingContact(contact);
  }, []);

  // Handle form submit
  const handleSubmit = useCallback(async (data: CreateContactRequest) => {
    setFormLoading(true);
    try {
      if (editingContact) {
        await contactsAPI.update(editingContact.id, data);
        showToast('Contact updated successfully', 'success');
      } else {
        await contactsAPI.create(data);
        showToast('Contact created successfully', 'success');
      }
      setIsModalOpen(false);
      setEditingContact(undefined);
      setRefetchTrigger((prev) => prev + 1);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to save contact';
      showToast(message, 'error');
    } finally {
      setFormLoading(false);
    }
  }, [editingContact, showToast]);

  // Handle delete contact
  const handleDeleteClick = useCallback((contact: Contact) => {
    setDeleteContact(contact);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteContact) return;

    setDeleteLoading(true);
    try {
      await contactsAPI.delete(deleteContact.id);
      showToast('Contact deleted successfully', 'success');
      setDeleteContact(undefined);
      setRefetchTrigger((prev) => prev + 1);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to delete contact';
      showToast(message, 'error');
    } finally {
      setDeleteLoading(false);
    }
  }, [deleteContact, showToast]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">
                Contacts Manager
              </h1>
              <p className="text-sm text-gray-600 mt-1">Manage your contacts efficiently</p>
            </div>
            <button
              onClick={handleCreate}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all shadow-md hover:shadow-lg font-medium"
            >
              <span className="flex items-center gap-2">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Contact
              </span>
            </button>
          </div>

          {/* Search and Sort */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <SearchBar 
                nameValue={nameQuery}
                emailValue={emailQuery}
                onNameChange={handleNameSearch}
                onEmailChange={handleEmailSearch}
                resultsCount={!loading && contacts.length > 0 ? contacts.length : undefined}
                totalCount={!loading && contacts.length > 0 ? pagination.total : undefined}
              />
              <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                <button
                  onClick={handleSortToggle}
                  className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all bg-white shadow-sm whitespace-nowrap"
                  aria-label={`Sort ${sortOrder === 'asc' ? 'descending' : 'ascending'}`}
                >
                  <span className="text-sm text-gray-700">
                    {sortOrder === 'asc' ? 'Oldest First' : 'Newest First'}
                  </span>
                  {sortOrder === 'asc' ? (
                    <svg className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg text-red-700 shadow-sm">
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          </div>
        )}

        {/* Contact List */}
        <ContactList
          contacts={contacts}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
          onViewDetails={handleViewDetails}
        />

        {/* Pagination */}
        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={handlePageChange}
          loading={loading}
        />
      </div>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingContact(undefined);
        }}
        title={editingContact ? 'Edit Contact' : 'Create Contact'}
      >
        <ContactForm
          contact={editingContact}
          onSubmit={handleSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingContact(undefined);
          }}
          loading={formLoading}
        />
      </Modal>

      {/* View Details Modal */}
      <Modal
        isOpen={!!viewingContact}
        onClose={() => setViewingContact(undefined)}
        title="Contact Details"
      >
        {viewingContact && (
          <ContactDetails
            contact={viewingContact}
            onClose={() => setViewingContact(undefined)}
            onEdit={() => {
              setEditingContact(viewingContact);
              setViewingContact(undefined);
              setIsModalOpen(true);
            }}
          />
        )}
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={!!deleteContact}
        title="Delete Contact"
        message={`Are you sure you want to delete ${deleteContact?.firstName} ${deleteContact?.lastName}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteContact(undefined)}
        loading={deleteLoading}
      />

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default App;
