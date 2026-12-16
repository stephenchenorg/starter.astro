import dayjs from './dayjs';

export default function formatDate(date: dayjs.ConfigType) {
  return dayjs(date).format('YYYY/MM/DD');
}
