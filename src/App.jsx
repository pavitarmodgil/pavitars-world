import { useEffect } from 'react';
import Experience from './world/Experience.jsx';
import Loader from './ui/Loader.jsx';
import Intro from './ui/Intro.jsx';
import Hud from './ui/Hud.jsx';
import Joystick from './ui/Joystick.jsx';
import HousePage from './ui/HousePage.jsx';
import { initInput } from './player/input.js';

export default function App() {
  useEffect(() => initInput(), []);

  return (
    <>
      <Experience />
      <div className="ui-layer">
        <Intro />
        <Hud />
        <Joystick />
        <HousePage />
      </div>
      <Loader />
    </>
  );
}
