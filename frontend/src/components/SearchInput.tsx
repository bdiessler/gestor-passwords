import React, { useState, useRef } from 'react';
import { Search, X } from 'lucide-react';

interface SearchInputProps {
  onSearch: (value: string) => void;
  placeholder?: string;
}

const SearchInput: React.FC<SearchInputProps> = ({ 
  onSearch, 
  placeholder = "Buscar..." 
}) => {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearch(inputValue.trim()); // Trim para eliminar espacios en blanco
    }
  };

  const handleSearchClick = () => {
    onSearch(inputValue.trim()); // Trim para eliminar espacios en blanco
  };

  const handleClearClick = () => {
    setInputValue('');
    onSearch(''); // Limpiar búsqueda
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div className="flex-1 relative">
      <Search 
        className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 cursor-pointer hover:text-gray-600" 
        size={20}
        onClick={handleSearchClick}
      />
      {inputValue && (
        <X 
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 cursor-pointer hover:text-gray-600" 
          size={20}
          onClick={handleClearClick}
        />
      )}
      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        value={inputValue}
        onChange={handleInputChange}
        onKeyPress={handleKeyPress}
        className={`input pl-10 ${inputValue ? 'pr-10' : 'pr-4'}`}
      />
    </div>
  );
};

export default SearchInput;
