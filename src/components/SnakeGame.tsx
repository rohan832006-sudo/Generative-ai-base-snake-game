import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, RotateCcw, Trophy } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 15 },
  { x: 10, y: 16 },
  { x: 10, y: 17 }
];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 150;

type Point = { x: number; y: number };
type GameState = 'MENU' | 'PLAYING' | 'GAME_OVER';

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  
  const requestRef = useRef<number>();
  const lastUpdateTimeRef = useRef<number>(0);
  const directionRef = useRef<Point>(INITIAL_DIRECTION);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      isOccupied = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    }
    return newFood!;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setFood(generateFood(INITIAL_SNAKE));
    setGameState('PLAYING');
    lastUpdateTimeRef.current = 0;
  };

  const handleGameOver = () => {
    setGameState('GAME_OVER');
    setHighScore(prev => Math.max(prev, score));
  };

  const gameLoop = useCallback((time: number) => {
    if (gameState !== 'PLAYING') return;

    if (!lastUpdateTimeRef.current) lastUpdateTimeRef.current = time;
    const progress = time - lastUpdateTimeRef.current;
    
    // speed logic, gets faster as score increases
    const currentSpeed = Math.max(50, INITIAL_SPEED - (score / 10) * 3);

    if (progress > currentSpeed) {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const currentDirection = directionRef.current;
        const newHead = {
          x: head.x + currentDirection.x,
          y: head.y + currentDirection.y
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          handleGameOver();
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          handleGameOver();
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        setFood(prevFood => {
          if (newHead.x === prevFood.x && newHead.y === prevFood.y) {
            setScore(s => s + 10);
            return generateFood(newSnake);
          }
          return prevFood;
        });

        // Remove tail if didn't eat food
        if (newHead.x !== food.x || newHead.y !== food.y) {
          newSnake.pop();
        }

        return newSnake;
      });
      lastUpdateTimeRef.current = time;
    }

    requestRef.current = requestAnimationFrame(gameLoop);
  }, [gameState, score, food, generateFood]);

  useEffect(() => {
    if (gameState === 'PLAYING') {
      requestRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, gameLoop]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (gameState !== 'PLAYING') {
        if (e.key === ' ' || e.key === 'Enter') {
          resetGame();
        }
        return;
      }

      const currentDir = directionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) directionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) directionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) directionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) directionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState]);

  return (
    <div className="flex flex-col items-center w-full max-w-[480px]">
      {/* HUD Panel */}
      <div className="w-full flex justify-between items-start mb-6 px-2">
        <div className="flex items-center gap-4 w-full">
          <h2 className="text-5xl font-digital tracking-widest flex items-center">
            SCORE: <span className="text-[#39ff14] ml-3 font-glitch animate-glitch opacity-90 inline-block drop-shadow-[0_0_8px_rgba(57,255,20,0.8)]">{String(score).padStart(5, '0')}</span>
          </h2>
          <div className="flex-1"></div>
          <div className="h-8 w-[2px] bg-[#333]"></div>
          <h2 className="text-3xl font-digital text-gray-500 pl-4 w-40 flex items-center tracking-widest">
            HIGH:<span className="ml-2 hover-glitch inline-block">{String(highScore).padStart(5, '0')}</span>
          </h2>
        </div>
      </div>

      {/* Game Board container */}
      <section className="relative w-full max-w-[440px]">
        <div 
          className="w-full relative flex flex-wrap content-start bg-[#000] border-4 border-[#00f3ff] hard-shadow-magenta aspect-square overflow-hidden"
        >
          {/* Grid Background Lines */}
          <div 
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: 'linear-gradient(#00f3ff 1px, transparent 1px), linear-gradient(90deg, #00f3ff 1px, transparent 1px)',
              backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`
            }}
          />

          {gameState === 'PLAYING' && (
            <>
              {/* SPEED indicator overlay */}
              <div className="absolute top-4 right-4 text-lg font-mono text-[#ff00ff] z-20 bg-black border border-[#ff00ff] px-2 py-1 uppercase font-bold animate-pulse">
                [SPD: {Math.max(1, score / 50 + 1).toFixed(1)}X]
              </div>

              {/* Food */}
              <div
                className="absolute bg-[#ff00ff] animate-pulse z-10 animate-glitch mix-blend-screen"
                style={{
                  width: `${100 / GRID_SIZE}%`,
                  height: `${100 / GRID_SIZE}%`,
                  left: `${(food.x / GRID_SIZE) * 100}%`,
                  top: `${(food.y / GRID_SIZE) * 100}%`,
                }}
              />
              
              {/* Snake */}
              {snake.map((segment, index) => {
                const isHead = index === 0;
                return (
                  <div
                    key={`${index}-${segment.x}-${segment.y}`}
                    className={`absolute ${isHead ? 'bg-[#fff]' : 'bg-[#00f3ff]/90'} z-10 border border-[#000]`}
                    style={{
                      width: `${100 / GRID_SIZE}%`,
                      height: `${100 / GRID_SIZE}%`,
                      left: `${(segment.x / GRID_SIZE) * 100}%`,
                      top: `${(segment.y / GRID_SIZE) * 100}%`,
                      transition: 'left 50ms linear, top 50ms linear',
                    }}
                  />
                );
              })}
            </>
          )}

          {/* Overlays */}
          {gameState === 'MENU' && (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-30 border-4 border-[#ff00ff] m-2">
               <h1 className="font-digital text-7xl text-white mb-8 text-glitch-split">
                 <span className="font-glitch inline-block animate-glitch">SYNTH</span>
                 <span className="text-[#ff00ff] font-glitch inline-block">SNAKE</span>
               </h1>
               <button 
                 onClick={resetGame}
                 className="flex items-center gap-2 px-6 py-3 border-4 border-[#00f3ff] text-xl uppercase font-bold text-[#00f3ff] hover:bg-[#00f3ff] hover:text-black transition-none focus:outline-none focus:ring focus:ring-[#ff00ff]"
               >
                 <Play className="w-6 h-6" /> [INIT_SEQUENCE]
               </button>
             </div>
          )}

          {gameState === 'GAME_OVER' && (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-30 border-4 border-[#ff00ff] m-2 animate-skew">
               <h2 className="font-digital text-6xl text-white mb-2 text-glitch-split">
                 <span className="font-glitch animate-glitch inline-block">SYS_</span>
                 <span className="text-[#ff00ff] font-glitch inline-block">ERR</span>
               </h2>
               <p className="font-mono text-[#00f3ff] mb-8 text-xl">DATA_END: {String(score).padStart(5, '0')}</p>
               <button 
                 onClick={resetGame}
                 className="flex items-center gap-2 px-6 py-3 border-4 border-[#ff00ff] text-xl uppercase font-bold text-[#ff00ff] hover:bg-[#ff00ff] hover:text-white transition-none"
               >
                 <RotateCcw className="w-6 h-6 animate-spin" /> [REBOOT]
               </button>
             </div>
          )}
        </div>
        
      </section>

      <div className="mt-6 font-mono text-xl text-[#00f3ff] uppercase bg-black px-4 py-2 border-2 border-[#00f3ff] hard-shadow-magenta animate-pulse">
        INPUT: [W A S D] OR [ARROWS]
      </div>
    </div>
  );
}
