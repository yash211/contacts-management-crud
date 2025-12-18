interface SearchBarProps {
  nameValue: string;
  emailValue: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  resultsCount?: number;
  totalCount?: number;
}

export default function SearchBar({ 
  nameValue, 
  emailValue, 
  onNameChange, 
  onEmailChange,
  resultsCount,
  totalCount 
}: SearchBarProps) {
  return (
    <div className="flex flex-row gap-3 items-center w-full">
      {/* Name Search */}
      <div className="relative w-48">
        <input
          type="text"
          value={nameValue}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Search by name..."
          className="w-full px-4 py-2.5 pl-11 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm transition-all"
        />
        <svg
          className="absolute left-3 top-3 h-5 w-5 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
      </div>

      {/* Email Search */}
      <div className="relative w-48">
        <input
          type="email"
          value={emailValue}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="Search by email..."
          className="w-full px-4 py-2.5 pl-11 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm transition-all"
        />
        <svg
          className="absolute left-3 top-3 h-5 w-5 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      </div>

      {/* Results Count - on extreme right */}
      {resultsCount !== undefined && totalCount !== undefined && (
        <div className="ml-auto">
          <span className="text-sm text-gray-600 font-medium whitespace-nowrap">
            Showing <span className="text-gray-900">{resultsCount}</span> of <span className="text-gray-900">{totalCount}</span> contacts
          </span>
        </div>
      )}
    </div>
  );
}
