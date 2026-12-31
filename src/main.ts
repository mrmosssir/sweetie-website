import "@/assets/style.css";

import { createApp, type App } from "vue";
import { createPinia } from "pinia";
import { defineRule, configure } from "vee-validate";
import { required, integer, min_value, max_value } from "@vee-validate/rules";
import { localize, setLocale } from "@vee-validate/i18n";
import zhTW from "@vee-validate/i18n/dist/locale/zh_TW.json";
import Application from "./App.vue";
import router from "./router";

// Font Awesome 輕量化配置
import { library } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";

// 只導入需要的圖標 (按需添加)
import {
  faAngleLeft,
  faAngleRight,
  faArrowLeft,
  faArrowRight,
  faBagShopping,
  faBars,
  faBreadSlice,
  faCakeCandles,
  faCartShopping,
  faChartSimple,
  faCheck,
  faCircleCheck,
  faCircleExclamation,
  faClipboardList,
  faCloudArrowUp,
  faCookieBite,
  faCopy,
  faCreditCard,
  faDollarSign,
  faEnvelope,
  faEye,
  faGreaterThan,
  faHeart,
  faImage,
  faLock,
  faMugHot,
  faPenToSquare,
  faPlus,
  faRectangleAd,
  faRightFromBracket,
  faSearch,
  faSpinner,
  faStarHalf,
  faStore,
  faStroopwafel,
  faTag,
  faTicket,
  faTrash,
  faTriangleExclamation,
  faTruck,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { faFacebook, faGoogle, faInstagram, faXTwitter } from "@fortawesome/free-brands-svg-icons";
import { faHeart as faRegularHeart } from "@fortawesome/free-regular-svg-icons";

// 只添加需要的圖標到庫中
library.add(
  faAngleLeft,
  faAngleRight,
  faArrowLeft,
  faArrowRight,
  faBagShopping,
  faBars,
  faBreadSlice,
  faCakeCandles,
  faCartShopping,
  faChartSimple,
  faCheck,
  faCircleCheck,
  faCircleExclamation,
  faClipboardList,
  faCloudArrowUp,
  faCookieBite,
  faCopy,
  faCreditCard,
  faDollarSign,
  faEnvelope,
  faEye,
  faFacebook,
  faGoogle,
  faGreaterThan,
  faHeart,
  faImage,
  faInstagram,
  faLock,
  faMugHot,
  faPenToSquare,
  faPlus,
  faRectangleAd,
  faRegularHeart,
  faRightFromBracket,
  faSearch,
  faSpinner,
  faStarHalf,
  faStore,
  faStroopwafel,
  faTag,
  faTicket,
  faTrash,
  faTriangleExclamation,
  faTruck,
  faXTwitter,
  faXmark,
);

// Define the validation rules that will be used in the project
defineRule("required", required);
defineRule("integer", integer);
defineRule("min_value", min_value);
defineRule("max_value", max_value);

// Configure vee-validate for Vue 3 with i18n
configure({
  generateMessage: localize({
    zh_TW: zhTW,
  }),
  validateOnInput: true,
});

// Set the active locale
setLocale("zh_TW");

const app: App<Element> = createApp(Application);

const pinia = createPinia();
app.component("fa-icon", FontAwesomeIcon);

app.use(pinia);
app.use(router);
app.mount("#app");
