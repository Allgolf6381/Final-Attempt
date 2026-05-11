import React, { useEffect, useState } from 'react';
import HUDTopBar from './HUDTopBar';

function useAutoNotifications(notifications) {
  const [visible, setVisible] = useState([]);
  useEffect(() => {
    setVisible(notifications.slice(0, 5));
    const timer = setTimeout(() => setVisible([]), 5000);
    return () => clearTimeout(timer);
  }, [notifications]);
  return visible;
}

export default function GameHUD({
  state, onOpenShop, onOpenStats,
  currentLevelBallsCollected, collectorBallsCollected,
  cartCapacity = 200, collectorCapacity = 100,
  gameSpeed, setGameSpeed, gameSpeedRef,
  easyLevelUp, setEasyLevelUp, easyLevelUpRef,
  hardMode, setHardMode, hardModeRef,
}) {
  const {
    money, day, time, popularity, player, cart,
    ballsInStock, totalBallsInCirculation, notifications,
    morningCollectionDone, ballsOnField, isRangeOpen, level,
  } = state;

  const hours = Math.floor(time / 60);
  const mins = String(time % 60).padStart(2, '0');
  const timeStr = `${hours > 12 ? hours - 12 : hours === 0 ? 12 : hours}:${mins} ${hours >= 12 ? 'PM' : 'AM'}`;
  const popColor = popularity < 30 ? '#ef4444' : popularity < 60 ? '#f59e0b' : '#22c55e';
  const uncollectedOnField = (ballsOnField || []).length;

  return (
    <HUDTopBar
      money={money}
      day={day}
      timeStr={timeStr}
      currentLevelBallsCollected={currentLevelBallsCollected}
      popularity={popularity}
      popColor={popColor}
      ballsInStock={ballsInStock}
      totalBallsInCirculation={totalBallsInCirculation}
      cart={cart}
      cartCapacity={cartCapacity}
      uncollectedOnField={uncollectedOnField}
      onOpenShop={onOpenShop}
      onOpenStats={onOpenStats}
      gameSpeed={gameSpeed}
      setGameSpeed={setGameSpeed}
      gameSpeedRef={gameSpeedRef}
      easyLevelUp={easyLevelUp}
      setEasyLevelUp={setEasyLevelUp}
      easyLevelUpRef={easyLevelUpRef}
      hardMode={hardMode}
      setHardMode={setHardMode}
      hardModeRef={hardModeRef}
      level={level}
    />
  );
}