import React, { useState, useEffect } from 'react';
import '../../assets/styles/ProductFilter.css';

const EMPTY = {
  productName: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  minPlayers: '',
  maxPlayers: '',
  difficultyLevel: ''
};

export default function ProductFilter({ onFilterChange, defaultValues = {} }) {
  const [criteria, setCriteria] = useState({ ...EMPTY, ...defaultValues });

  useEffect(() => {
    setCriteria(prev => ({ ...prev, ...defaultValues }));
  }, [defaultValues]);

  const handleChange = e =>
    setCriteria({ ...criteria, [e.target.name]: e.target.value });

  const handleSubmit = e => {
    e.preventDefault();
    const cleaned = {};
    Object.entries(criteria).forEach(([k, v]) => {
      if (v !== '')
        cleaned[k] = [
          'minPrice',
          'maxPrice',
          'minPlayers',
          'maxPlayers'
        ].includes(k)
          ? Number(v)
          : v;
    });
    onFilterChange(cleaned);
  };

  const handleReset = () => {
    setCriteria(EMPTY);
    onFilterChange({});
  };

  return (
    <form className="product-filter-form" onSubmit={handleSubmit}>
      <input
        name="productName"
        placeholder="Tên sản phẩm"
        value={criteria.productName}
        onChange={handleChange}
      />
      <select name="category" value={criteria.category} onChange={handleChange}>
        <option value="">--Danh mục--</option>
        <option value="BOARD_GAME">Board Games</option>
        <option value="PUZZLE">Puzzles</option>
      </select>
      <input
        name="minPrice"
        type="number"
        placeholder="Giá từ"
        value={criteria.minPrice}
        onChange={handleChange}
      />
      <input
        name="maxPrice"
        type="number"
        placeholder="Giá đến"
        value={criteria.maxPrice}
        onChange={handleChange}
      />
      <input
        name="minPlayers"
        type="number"
        placeholder="Người chơi từ"
        value={criteria.minPlayers}
        onChange={handleChange}
      />
      <input
        name="maxPlayers"
        type="number"
        placeholder="Người chơi đến"
        value={criteria.maxPlayers}
        onChange={handleChange}
      />
      <select
        name="difficultyLevel"
        value={criteria.difficultyLevel}
        onChange={handleChange}
      >
        <option value="">--Độ khó--</option>
        <option value="Dễ">Dễ</option>
        <option value="Trung bình">Trung bình</option>
        <option value="Khó">Khó</option>
      </select>
      <button type="submit">Lọc</button>
      <button type="button" onClick={handleReset}>
        Xoá lọc
      </button>
    </form>
  );
}
