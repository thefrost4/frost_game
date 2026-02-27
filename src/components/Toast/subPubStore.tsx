let listeners: Array<listeners> = [];
export type listeners = (a: Array<toastItem>) => void;
// const toast: Array<toastItem> = [];
export interface toastItem {
  state: 'error' | 'success' | 'info';
  message: string;
  id: string;
}

// const isArray = (a: any): boolean => {
  //Object.prototype.toString()，不接受参数，他会读取this里面的某一个属性，
  //这个属性代表了该对象的类型，早期规范中这个属性叫[[Class]],所以
  //Object.prototype.toString (任何值)都会是'[object Object]',因为this指向Object.prototype这个对象

  // return Object.prototype.toString.call(a) === '[object Array]';
// };

//采用的是函数式闭包，这个tsx文件就像一个类一样
// publish,subscribe是public方法，其他的都是private,这个tsx文件就是调度中心（store)

export const publish = (newToast: Omit<toastItem, 'id'> | Array<Omit<toastItem, 'id'>>) => {
  console.log('有任务发布啦');
  //加入要执行任务
  const incoming = Array.isArray(newToast) ? newToast : [newToast];

  const toastWithId: Array<toastItem> = incoming.map((item /* , index */) => ({ ...item, id: crypto.randomUUID() }));

  //让订阅者执行任务,只管新增的部分
  listeners.forEach((fn) => fn(toastWithId));
};

export const subscribe = (fn: listeners): (() => void) => {
  //增加监听者listeners,任何在listeners里面的函数都会在publish时被调用
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((i) => i != fn);
  };
};

declare global {
  interface Function {
    myCall(target: any, ...args: any[]): any;
    myApply(target: any, args: any[]): any;
    myBind(target: any, ...args: any[]): any;
  }
}
//手写apply,apply在函数上调用，写在原型链上
//箭头函数没有this,它会捕获定义时所在的上下文的this,所以这里必须使用 = function(){}
Function.prototype.myApply = function (target, ...args) {
  //在context上创建临时的函数，并调用，调用后销毁
  if (typeof this !== 'function') {
    throw new Error('only function can use myApply');
  }
  //globalThis是获取顶层元素的方法，浏览器里面是window,node里是global,web worker里是self
  target = target || globalThis;
  //防止覆盖原有方法
  const fnKey = Symbol('fn');
  target[fnKey] = this;
  // 通过原型链调用myApply,this指向那个最开始的function
  const result = target[fnKey](...args);
  delete target[fnKey];
  return result;
};
// 手写call,与apply不同的是参数是一个数组
Function.prototype.myCall = function (target, args) {
  if (typeof this !== 'function') {
    throw new Error('only function can use myCall');
  }
  target = target || window;
  const fnKey = Symbol('fn');
  target[fnKey] = this;
  let result;
  if (!Array.isArray(args)) {
    result = target[fnKey]();
  } else {
    result = target[fnKey](...args);
  }
  delete target[fnKey];
  return result;
};
//手写bind
Function.prototype.myBind = function (target, args) {
  if (typeof this !== 'function') throw new Error('only function can use myBind');
  const self = this;

  return function F(this: any, ...newArgs: any[]) {
    if (this instanceof F) {
      //下面这个注释可以忽略ts类型注解，这里屏蔽类型检查错误，声明self是一个可以当做构造函数使用的函数
      //@ts-ignore
      return new self(...args, ...newArgs);
    }
    return self.apply(target, args.concat(newArgs));
  };
};
