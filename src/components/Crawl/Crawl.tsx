import styles from './Crawl.module.css';
import DynamicVirtualTable from '../VirtualTable/DynamicVirtualTable';
// const generateMockList = () => {
//   const arr = [];
//   for (let i = 0; i < 1000; i++) {
//     arr.push({
//       id: `${i}`,
//       color: 'color',
//       clarity: 'clarity',
//       cut: 'cut',
//       price: i,
//       shape: 'shape',
//       specification: 'spec',
//     });
//   }
//   return arr;
// };
// const list = generateMockList();

const AddCrawlTaskCard = () => {
  return (
    <div className={styles.crawlCard}>
      <label htmlFor="addTask" style={{ fontSize: '8px', margin: '1px' }}>
        输入需要爬取的url
      </label>
      <input id="addTask" className={styles.addTaskInput}></input>
      <div className={styles.exampleUrl}>example: https://zhihu.com</div>
    </div>
  );
};
const Crawl = () => {
  // useEffect(()=>{
  //  const crawlResults = getUserTasks()

  //  return
  // },[])
  return (
    <div className={styles.totalContainer}>
      <AddCrawlTaskCard></AddCrawlTaskCard>
      <DynamicVirtualTable></DynamicVirtualTable>
    </div>
  );
};

export default Crawl;
