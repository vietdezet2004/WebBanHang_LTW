import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Sidebar.css';

const categories = [
  { value: 'BOARD_GAME', label: 'Board Games' },
  { value: 'PUZZLE', label: 'Puzzles' },
  { value: 'OTHER', label: 'Other Games' }
];

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleClick = category => {
    const params = new URLSearchParams(location.search);
    const q = new URLSearchParams();
    q.set('category', category);

    const pn = params.get('productName');
    const diff = params.get('difficultyLevel');
    const minP = params.get('minPlayers');
    const maxP = params.get('maxPlayers');
    const minPrice = params.get('minPrice');
    const maxPrice = params.get('maxPrice');

    if (pn) q.set('productName', pn);
    if (diff) q.set('difficultyLevel', diff);
    if (minP) q.set('minPlayers', minP);
    if (maxP) q.set('maxPlayers', maxP);
    if (minPrice) q.set('minPrice', minPrice);
    if (maxPrice) q.set('maxPrice', maxPrice);

    navigate(`/products?${q.toString()}`);
  };

  return (
    <aside className="sidebar-container">
      <h3>Game Categories</h3>
      <ul>
        {categories.map(cat => (
          <li key={cat.value} onClick={() => handleClick(cat.value)}>
            {cat.label}
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default Sidebar;
