console.log('worker脚本已加载');
self.onmessage = function (event) {
  const { task, data } = event.data;
  console.log(task, 'task');
  if (task === 'heavyComputation') {
    const result = heavyComputation(data);
    self.postMessage(result);
  }
};
function heavyComputation(data: number[]) {
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    sum += data[i] ** 2;
    console.log(sum, 'sum');
  }
  return sum;
}
