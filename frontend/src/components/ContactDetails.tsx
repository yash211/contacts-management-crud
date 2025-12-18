import type { Contact } from '../types/contact';

interface ContactDetailsProps {
  contact: Contact;
  onClose: () => void;
  onEdit: () => void;
}

export default function ContactDetails({ contact, onClose, onEdit }: ContactDetailsProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">First Name</label>
          <p className="text-sm text-gray-900">{contact.firstName}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Last Name</label>
          <p className="text-sm text-gray-900">{contact.lastName}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
          <p className="text-sm text-gray-900">{contact.email}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Phone</label>
          <p className="text-sm text-gray-900">{contact.phone || <span className="text-gray-400">Not provided</span>}</p>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-500 mb-1">Tags</label>
          <div className="flex flex-wrap gap-2">
            {contact.tags && contact.tags.length > 0 ? (
              contact.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800 border border-purple-200"
                >
                  {tag}
                </span>
              ))
            ) : (
              <span className="text-sm text-gray-400">No tags</span>
            )}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Created At</label>
          <p className="text-sm text-gray-900">{formatDate(contact.createdAt)}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Updated At</label>
          <p className="text-sm text-gray-900">{formatDate(contact.updatedAt)}</p>
        </div>
      </div>

      <div className="flex gap-3 pt-4 border-t">
        <button
          onClick={onEdit}
          className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors font-medium"
        >
          Edit Contact
        </button>
        <button
          onClick={onClose}
          className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors font-medium border border-gray-300"
        >
          Close
        </button>
      </div>
    </div>
  );
}

