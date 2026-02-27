import styles from '@/components/Poker/PokerHome.module.css';
import { useState, useEffect, useRef } from 'react';
// import { io, type Socket } from 'socket.io-client';
import { publish } from '../Toast/subPubStore';
import { useNavigate } from 'react-router-dom';
import { useSocketEvent } from '../Store/webSocket';

import { useWs } from '../Store/webSocket';
import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { initiateRoomId, initiateOtherPlayer } from '../Store/roomSlice';
// import type { RootState } from '../Store/store';
const PokerHome = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { socket } = useWs()!;
  useSocketEvent('initiateOtherPlayer', (players: string[]) => {
    dispatch(initiateOtherPlayer(players));
  });
  const joinRoom = useCallback(
    async (roomId: string) => {
      const res: { ok: boolean; msg: string } = await socket.emitWithAck('join', roomId);
      if (res.ok) {
        dispatch(initiateRoomId(res.msg));
        publish({ state: 'success', message: '成功加入房间' });
        navigate('/pokergame');
      } else {
        if (res.msg === 'Error: 该玩家已经进入房间，不要重复加入') {
          const res2 = await socket.emitWithAck('getState', roomId);
          dispatch(initiateOtherPlayer(res2.msg));
          navigate('/pokergame');
        } else {
          publish({ state: 'error', message: res.msg });
          console.log(res.msg);
        }
      }
    },
    [navigate, socket, dispatch],
  );
  const [joinRoomState, setJoinRoomState] = useState(false);

  useEffect(() => {
    return () => {};
  }, []);

  return (
    <div className={styles.lobby}>
      <div className={styles.buttonContainer}>
        <button
          className={styles.beginGameButton}
          onClick={async () => {
            const response = await socket.emitWithAck('createRoom');
            if (response.ok) {
              publish({ state: 'success', message: '创建房间成功' });
              dispatch(initiateRoomId(response.msg));
              navigate('/pokergame');
            } else {
              publish({ state: 'error', message: response.msg });
            }
          }}
        >
          创建房间
        </button>
        <button
          className={styles.beginGameButton}
          onClick={() => {
            setJoinRoomState(true);
          }}
        >
          加入游戏
        </button>
      </div>
      {joinRoomState ? (
        <InputRoomId
          close={() => {
            setJoinRoomState(false);
          }}
          joinRoom={joinRoom}
        />
      ) : (
        ''
      )}
    </div>
  );
};

/* 输入六位数的房间码 */
const InputRoomId = ({ joinRoom, close }: { joinRoom: (roomId: string) => void; close: () => void }) => {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>(Array(6).fill(null));
  const handleChange = async (value: string, index: number) => {
    if (!/^[a-zA-Z0-9]*$/.test(value)) {
      publish({ state: 'error', message: '房间号只允许数字或字符' });
      return;
    }

    const newCode = [...code];
    // 取最后输入的字符（防止一个框里出现多个数字）
    newCode[index] = value.slice(-1);
    setCode(newCode);

    // 如果输入了内容，且不是最后一个，自动跳到下一格
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
    if (newCode.every((i) => i)) {
      //六位全部输入，尝试进入房间
      await joinRoom(newCode.join(''));
    }
  };
  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    //主要处理删除事件
    if (e.key === 'Backspace') {
      // 如果当前格没内容，且不是第一格，删除时跳回上一格并聚焦
      if (!code[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
    if (e.key === 'Enter') {
      if (code.every((i) => i)) {
        //六位全部输入，尝试进入房间
        await joinRoom(code.join(''));
      }
    }
  };
  const handlePaste = (e: React.ClipboardEvent) => {
    const pasteData = e.clipboardData.getData('text').slice(0, 6);
    if (/^[a-zA-Z0-9]+$/.test(pasteData)) {
      const newCode = pasteData.split('').slice(0, 6);
      setCode(newCode);
      // 聚焦到最后一格或下一格
      inputRefs.current[Math.min(pasteData.length, 5)]?.focus();
    }
  };
  return (
    <>
      <div className={styles.maskLayer} onClick={close}>
        <div className={styles.joinRoomWrapper}>
          <div>请输入房间码</div>
          <div
            className={styles.inputWrapper}
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            {code.map((char, index) => (
              <input
                key={index}
                className={styles.joinRoomInput}
                type="text"
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                value={char}
                maxLength={1}
                inputMode="text"
                onChange={(e) => handleChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                // 点击时自动全选，方便修改
                onFocus={(e) => e.target.select()}
                onPaste={handlePaste}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};
export default PokerHome;
