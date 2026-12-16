// 規則在 cs-standards 套件（公司共用、唯一一份）；這裡只寫本專案不檢查的檔
import { astro } from 'cs-standards/eslint';

export default astro({
  ignores: [
    'src/layouts/scripts/*.astro',
  ],
});
