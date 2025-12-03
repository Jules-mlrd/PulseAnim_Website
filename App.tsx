import React from 'react';
import { LandingPage } from './components/UI/LandingPage';

const App: React.FC = () => {
  return (
    <div className="relative w-full h-screen bg-[#ffffff] overflow-hidden font-sans">
      <LandingPage />
    </div>
  );
};

export default App;