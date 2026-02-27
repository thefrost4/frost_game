import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSelector /* , useDispatch */ } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import styles from './PokerGame.module.css'; // 确保文件名一致
import { useSocketEvent, useWs } from '../Store/webSocket';
import { type RootState } from '../Store/store';
import { publish } from '../Toast/subPubStore';

// --- 类型定义 ---
type Pretify<T> = {
  [K in keyof T]: T[K];
} & {};
export type cardSuit = '♦' | '♠' | '♣' | '♥';
export type cardRank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'rJoker' | 'bJoker';

// 你的原始类型定义
export type PokerCard = [cardSuit, Exclude<cardRank, 'rJoker' | 'bJoker'>] | [null, 'rJoker' | 'bJoker'];

// 游戏阶段
export type GamePhase = 'waiting' | 'readying' | 'robbing' | 'playing' | 'settlement';

// 玩家接口
export interface Player {
  name: string;
  avatar?: string;
  isReady: boolean;
  role: 'peasant' | 'landlord' | 'spectator';
  cardCount: number; // 剩余牌数
  cards: PokerCard[]; // 只有"我"有数据，其他人为空
  robScore: number; // -1:未操作, 0:不抢, 1-3:分
}

// 统一的大房间数据接口
export interface RoomData {
  roomId: string;
  state: GamePhase;
  players: Player[];

  // 游戏核心数据 (可空或默认值)
  multiplier: number;
  bottom: number; // 底分
  bottomCards: PokerCard[]; // 地主底牌
  landerId: string | null; // 地主ID

  // 流程控制
  currentTurn: string | null; // 当前该谁操作
  lastCard: PokerCard[]; // 桌面上一手出的牌
  lastPlayerId: string | null; // 谁出的上一手牌

  // 抢地主相关
  firstOneToRobLander: string | null;
  currentOneToRobLander: string | null;
}

// --- 辅助组件: 单张卡牌 ---
const Card = ({ card, onClick, isSelected = false, small = false }: { card: PokerCard; onClick?: () => void; isSelected?: boolean; small?: boolean }) => {
  const [suit, rank] = card;

  // 计算颜色
  const isRed = suit === '♥' || suit === '♦' || rank === 'rJoker';
  const displayRank = rank === 'rJoker' ? 'JOKER' : rank === 'bJoker' ? 'JOKER' : rank;
  // const displaySuit = suit || (rank === 'rJoker' ? '大' : '小'); // 用于无障碍或简单的显示

  return (
    <div className={`${styles.card} ${isSelected ? styles.selected : ''} ${small ? styles.small : ''} ${isRed ? styles.red : styles.black}`} onClick={onClick}>
      <div className={styles.cardRank}>{displayRank}</div>
      <div className={styles.cardRank}>{suit}</div>
      <div className={styles.cardSuit}>{suit}</div>
    </div>
  );
};

// --- 辅助组件: 玩家头像区域 ---
const PlayerInfo = ({ player, isTurn, isLander, position }: { player: Pretify<Player>; isTurn: boolean; isLander: boolean; position: 'left' | 'right' | 'me' }) => {
  return (
    <div className={`${styles.playerWrapper} ${styles[position]} ${isTurn ? styles.activeTurn : ''}`}>
      <div className={styles.avatarBox}>
        <div className={styles.avatar}>{player.name[0]}</div>
        {isLander && <div className={styles.roleBadge}>地主</div>}
      </div>
      <div className={styles.metaData}>
        <div className={styles.playerName}>{player.name}</div>
        <div className={styles.cardCount}>{player.cardCount} 张</div>
        {/* 状态提示 */}
        <div className={styles.statusText}>
          {player.isReady && position !== 'me' && '已准备'}
          {!player.isReady && position !== 'me' && '未准备'}
          {player.robScore > 0 ? `${player.robScore}分` : player.robScore === 0 ? '不抢' : ''}
        </div>
      </div>
    </div>
  );
};
// 2. 定义 Mock 数据
const MOCK_ROOM_DATA: RoomData = {
  roomId: '88886666',
  state: 'playing', // 尝试改为 'robbing' 或 'waiting' 查看不同UI

  // --- 核心数值 ---
  multiplier: 240,
  bottom: 100,

  // --- 身份与回合 ---
  landerId: 'user_left_101', // 地主是左边那个人
  currentTurn: 'user_me_007', // 当前轮到 "我" 出牌 (按钮高亮)
  lastPlayerId: 'user_right_102', // 上一手是右边出的

  // --- 桌面卡牌 ---
  bottomCards: [
    ['♠', 'A'],
    ['♥', '2'],
    ['♦', '2'],
  ] as PokerCard[],

  lastCard: [
    ['♠', '9'],
    ['♣', '9'],
  ] as PokerCard[], // 桌面显示上一手打出的对9

  // --- 抢地主过程 (游戏中通常为 null) ---
  firstOneToRobLander: null,
  currentOneToRobLander: null,

  // --- 玩家列表 ---
  players: [
    {
      name: '暴躁老哥', // 左边玩家
      avatar: '暴',
      isReady: true,
      role: 'landlord', // 地主
      cardCount: 17, // 地主剩17张
      cards: [], // 别人的牌你看不到
      robScore: 3,
    },
    {
      name: '偷鸡小能手', // 右边玩家
      avatar: '偷',
      isReady: true,
      role: 'peasant',
      cardCount: 15,
      cards: [],
      robScore: 0, // 不抢
    },
    {
      name: 'frost', // ⚠️ 重要：这里必须匹配你代码里获取到的 myName (默认为 "me")
      avatar: '我',
      isReady: true,
      role: 'peasant',
      cardCount: 13,
      robScore: 1,
      // 你的手牌：测试各种花色和大小王
      cards: [
        ['♦', '3'],
        ['♣', '3'],
        ['♥', '4'],
        ['♠', '5'],
        ['♦', '5'],
        ['♣', '6'],
        ['♥', '10'],
        ['♠', 'J'],
        ['♦', 'Q'],
        ['♣', 'K'],
        ['♥', 'A'],
        [null, 'bJoker'], // 小王
        [null, 'rJoker'], // 大王
      ] as PokerCard[],
    },
  ],
};
// --- 主组件 ---
const PokerGame = () => {
  const navigate = useNavigate();
  // const dispatch = useDispatch();
  const { socket } = useWs();
  const roomId = useSelector((state: RootState) => state.room.roomId);
  // 从 Redux 获取我的信息，用于判断哪个 Player 是我
  // 假设 Redux 里存了 username
  const myName = useSelector((state: RootState) => state.user.name) || 'me';

  const [roomData, setRoomData] = useState<RoomData | null>(MOCK_ROOM_DATA);
  const [loading /* , setLoading */] = useState(false);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]); // 记录选中手牌的下标
  //  async function myEmit(eventName: string) {
  //     if (!socket) {
  //       console.log('无socket实例');
  //       return;
  //     }
  //     const response:{ok:boolean,msg:any} = await socket.emitWithAck(eventName, arguments);
  //     if(!response.ok){
  //       console.log(response.msg)
  //       console.log(`${eventName} 事件失败`)
  //       return '寄了'
  //     }
  //     return response;
  //   }

  async function sync() {
    const latest_roomData: { ok: boolean; msg: RoomData } = await socket.emitWithAck('sync', roomId);
    if (latest_roomData.ok) {
      setRoomData(latest_roomData.msg);
    } else {
      console.log('没拿到正确数据');
    }
  }
  useSocketEvent(
    'update',
    useCallback(() => {
      sync();
    }, [sync]),
  );
  // 1. WebSocket 核心同步逻辑
  useEffect(() => {
    //不能一开始就同步，因为必须要在后端创建好房间后再同步，但是点击创建房间后跳转到该页面时该房间还未创建好，我们没拿到房间号
    if (!socket) return;
    // socket.on('update', handleUpdate);

    // 首次挂载主动拉取一次
    sync();

    return () => {
      // socket.off('update', handleUpdate);
    };
  }, [socket]);

  // 2. 视角计算：将 players 数组旋转，确保 'me' 在底部
  const { me, left, right } = useMemo(() => {
    if (!roomData || roomData.players.length === 0) return { me: null, left: null, right: null };

    const players = roomData.players;
    const myIndex = players.findIndex((p) => p.name === myName);

    if (myIndex === -1) {
      // 观战模式或未找到自己
      return { me: players[0], right: players[1], left: players[2] };
    }

    // 斗地主三人局逻辑
    // 我 (myIndex)
    // 下家/右手边 (myIndex + 1)
    // 上家/左手边 (myIndex + 2)
    const mePlayer = players[myIndex];
    const rightPlayer = players[(myIndex + 1) % 3];
    const leftPlayer = players[(myIndex + 2) % 3];

    return { me: mePlayer, left: leftPlayer, right: rightPlayer };
  }, [roomData, myName]);

  // 3. 交互逻辑
  const toggleSelect = (index: number) => {
    if (selectedIndices.includes(index)) {
      setSelectedIndices((prev) => prev.filter((i) => i !== index));
    } else {
      setSelectedIndices((prev) => [...prev, index]);
    }
  };

  //
  const handlePlay = async () => {
    const targetCards = getSelectedCards();
    console.log(selectedIndices);
    const response: { ok: boolean; msg: string } = await socket.emitWithAck('play', roomId, targetCards);
    console.log(response);
    if (!response.ok) {
      publish({ state: 'error', message: response.msg });
      return;
    }
    setSelectedIndices([]);
  };

  const getSelectedCards = () => {
    if (!me) return [];
    return selectedIndices.map((idx) => me.cards[idx]);
  };

  if (loading || !roomData) return <div className={styles.loading}>正在连接房间...</div>;

  return (
    <div className={styles.gameContainer}>
      {/* 顶部栏 */}
      <div className={styles.topBar}>
        <button className={styles.exitBtn} onClick={() => navigate('/pokerhome')}>
          退出
        </button>
        <button className={styles.exitBtn} onClick={() => sync()}>
          尝试同步
        </button>
        <div className={styles.roomStats}>
          <span>房间: </span>
          <span className={styles.roomId}>{roomData.roomId}</span>
          <span>底分: {roomData.bottom}</span>
          <span>倍数: {roomData.multiplier}</span>
        </div>
        <div className={styles.bottomCards}>
          {roomData.bottomCards.length > 0 ? roomData.bottomCards.map((c, i) => <Card key={i} card={c} small />) : <div className={styles.hiddenBottom}>底牌</div>}
        </div>
      </div>

      {/* 游戏桌面区域 */}
      <div className={styles.tableArea}>
        {/* 左边玩家 */}
        {left && <PlayerInfo player={left} position="left" isTurn={roomData.currentTurn === left.name} isLander={roomData.landerId === left.name} />}

        {/* 右边玩家 */}
        {right && <PlayerInfo player={right} position="right" isTurn={roomData.currentTurn === right.name} isLander={roomData.landerId === right.name} />}

        {/* 中央出牌展示区 */}
        <div className={styles.centerTable}>
          {roomData.lastCard && roomData.lastCard.length > 0 && (
            <div className={styles.lastPlayed}>
              {roomData.lastCard.map((c, i) => (
                <Card key={i} card={c} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 底部：我的操作区 */}
      {me && (
        <div className={styles.myArea}>
          {/* 按钮控制栏 (悬浮在手牌上方) */}
          <div className={styles.actionToolbar}>
            {/* 准备阶段 */}
            {roomData.state === 'readying' && (
              <button
                className={styles.btnPrimary}
                onClick={async () => {
                  await socket.emitWithAck('ready', roomId);
                }}
              >
                {me.isReady ? '取消准备' : '准备'}
              </button>
            )}

            {/* 抢地主阶段 */}
            {roomData.state === 'robbing' && roomData.currentOneToRobLander === me.name && (
              <>
                <button className={styles.btnSecondary} onClick={() => socket.emit('rob', roomId, 0, () => {})}>
                  不抢
                </button>
                <button className={styles.btnPrimary} onClick={() => socket.emit('rob', roomId, 1, () => {})}>
                  1分
                </button>
                <button className={styles.btnPrimary} onClick={() => socket.emit('rob', roomId, 2, () => {})}>
                  2分
                </button>
                <button className={styles.btnDanger} onClick={() => socket.emit('rob', roomId, 3, () => {})}>
                  3分
                </button>
              </>
            )}

            {/* 出牌阶段 */}
            {roomData.state === 'playing' && roomData.currentTurn === me.name && (
              <>
                <button
                  className={styles.btnSecondary}
                  onClick={() => {
                    socket.emit('play', roomId, [], (response: { ok: boolean; msg: string }) => {
                      if (!response.ok) publish({ state: 'error', message: response.msg });
                    });
                  }}
                >
                  不出
                </button>
                {/*在前端做一次出牌校验，后端再做一次校验，耗时不是问题 */}
                <button className={styles.btnSuccess} disabled={selectedIndices.length === 0} onClick={() => handlePlay()}>
                  出牌
                </button>
              </>
            )}
          </div>

          {/* 我的手牌 */}
          <div className={styles.handContainer}>
            <div className={styles.handWrapper}>
              {me.cards.map((card, idx) => (
                <div key={`${idx}-${card[0] || 'joker'}`} className={styles.cardPosition} style={{ '--idx': idx } as any}>
                  <Card card={card} isSelected={selectedIndices.includes(idx)} onClick={() => toggleSelect(idx)} />
                </div>
              ))}
            </div>
          </div>

          <div className={styles.myInfoBadge}>{roomData.landerId === me.name ? '🤠 地主' : '👨‍🌾 农民'}</div>
        </div>
      )}
    </div>
  );
};

export default PokerGame;
