import { login, register } from '@/apis/loginRegister';
import styles from '@/components/Login/Login.module.css';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { /* useSelector, */ useDispatch } from 'react-redux';
import { initiateUser } from '../Store/userSlice';
import { useWs } from '../Store/webSocket';
interface loginResponse {
  message: string;
  id: number;
  username: string;
}
interface registerResponse {
  message: string;
}
const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [isLog, setIsLog] = useState(true);
  const dispatch = useDispatch();
  const { socket } = useWs();
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!username.trim()) {
      alert('用户名不能为空');
      return;
    }
    if (!password.trim()) {
      alert('密码不能为空');
      return;
    }
    try {
      if (isLog) {
        const result: loginResponse = await login(username, password);
        socket.connect();
        dispatch(initiateUser(result.username));
        toast.success(`登录成功！欢迎你，${result.username}!`);
      } else {
        const result: registerResponse = await register(username, password, email);
        toast.success(result.message);
      }
      navigate('/');
    } catch (error) {
      // 错误已经在request拦截器中处理并显示toast了
      console.error('登录/注册失败:', error);
    }
  };
  return (
    <div className={styles.backgroundPage}>
      <form className={styles.loginPage} onSubmit={(e: React.FormEvent<HTMLFormElement>) => handleLogin(e)}>
        <div className={styles.selectArea}>
          <h3 className={`${styles.loginOrRegister} ${isLog ? '' : styles.notChosen}`} onClick={() => setIsLog(true)}>
            登录
          </h3>
          <h3 style={{ marginTop: 0 }}>|</h3>
          <h3
            className={`${styles.loginOrRegister} ${isLog ? styles.notChosen : ''}`}
            onClick={() => {
              setIsLog(false);
            }}
          >
            注册
          </h3>
        </div>
        <div className={styles.usernameItem}>
          <label htmlFor="username">用户名</label>
          <input
            id="username"
            placeholder="请输入用户名"
            style={{ outline: 'none' }}
            type="text"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setUsername(e.target.value);
            }}
          />
        </div>

        {!isLog && (
          <div className={styles.emailItem}>
            <label htmlFor="email">邮 箱</label>
            <input id="email" placeholder="请输入邮箱" type="text" style={{ outline: 'none' }} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} />
          </div>
        )}

        <div className={styles.passwordItem}>
          <label htmlFor="password">密 码</label>
          <div className={styles.passwordWrapper}>
            <input
              id="password"
              placeholder="请输入密码"
              style={{ outline: 'none' }}
              type={showPassword ? 'text' : 'password'}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            />
            <span
              className={styles.eyeIcon}
              onClick={() => {
                setShowPassword(!showPassword);
              }}
            >
              {showPassword ? '🙈' : '👁️'}
            </span>
          </div>
        </div>

        <button type="submit" className={styles.submitBtn}>
          {isLog ? '确认登录' : '确定注册'}
        </button>
      </form>
    </div>
  );
};
export default Login;
