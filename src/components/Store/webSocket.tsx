import { io, type Socket } from 'socket.io-client';
import { publish } from '../Toast/subPubStore';
export const socket = io(import.meta.env.VITE_URL, {
  path: '/poker/ws',
  withCredentials: true,
  autoConnect: false, //使用socket.connect()手动连接
});
socket.on('connect', () => {
  console.log('connected to server');
  publish({ state: 'success', message: 'websocket connection created' });
});

import React, { createContext, useContext, useEffect, useState } from 'react';

const WsContext = createContext<{ socket: Socket; isConnected: boolean }>({ socket, isConnected: false });
export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [isConnected, setIsConnected] = useState(socket.connected);
  useEffect(() => {
    if (!socket.connected) socket.connect();
    function onConnect() {
      setIsConnected(true);
    }
    function onDisconnect() {
      setIsConnected(false);
    }
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.disconnect();
    };
  }, []);
  return <WsContext.Provider value={{ socket, isConnected }}>{children}</WsContext.Provider>;
};

export const useWs = () => useContext(WsContext);

//封装一个钩子，组件卸载时自动取消监听，防止重复监听
export const useSocketEvent = (eventName: string, callback: any) => {
  useEffect(() => {
    if (!callback) return;
    socket.on(eventName, callback);
    return () => {
      socket.off(eventName, callback);
    };
  }, [eventName, callback]);
};
