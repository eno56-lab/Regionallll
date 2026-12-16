import el,{header as headerEl,div,h1,a,button,span,svg,path} from "/Utils/elements.js";
import {useLayoutEffect,useContext,useRef,useCallback,useState} from "/cdn/react";
import useLang from "/Utils/use-lang.js";
import loadCss from "/Utils/load-css.js";
import {Globals} from "/Views/index.js";
import ListView from "/Views/list.js";
import debounce from "/Utils/debounce-function.js";
import {isSafari,isIOS} from "/cdn/react-device-detect";

const cssLoaded = loadCss("/Components/banner-bar.css");

const GITHUB_PATH = "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z";

export default el(function BannerBar({onMenuClick,menuOpen}){
  const t = useLang();
  const globals = useContext(Globals);
  const bannerRef = useRef();
  const setRef = useCallback(node=>{bannerRef.current = node;},[]);

  useLayoutEffect(()=>{
    const update = debounce(()=>{
      if(bannerRef.current){
        globals.patchState({bannerHeight: bannerRef.current.clientHeight});
      }
    },350);
    window.addEventListener("resize",update);
    update();
    return ()=>window.removeEventListener("resize",update);
  },[globals.patchState]);

  const [showIosWarning,setShowIosWarning] = useState(isSafari || isIOS);
  const closeWarning = useCallback(()=>setShowIosWarning(false),[]);

  const goHome = ()=>{
    if(globals.state.view !== ListView){
      globals.setView(ListView);
    }
  };

  return headerEl({className:"banner fixed",ref:setRef},
    div({className:"banner-inner"},
      button({
        className:"icon-btn banner-menu-btn",
        type:"button",
        onClick:onMenuClick,
        "aria-label":menuOpen?"Close menu":"Open menu",
        "aria-expanded":menuOpen?"true":"false"
      },div({className:`icon ${menuOpen?"multiply":"menu"}`})),
      div({
        className:"banner-brand",
        role:"button",
        tabIndex:0,
        onClick:goHome,
        onKeyDown:e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();goHome();}}
      },
        span({className:"banner-mark","aria-hidden":"true"},"LoR"),
        h1({className:"banner-title"},t("lor_card_maker"))
      ),
      a({
        href:"https://github.com/muggy8/lor-card-maker",
        target:"_blank",
        rel:"noopener noreferrer",
        className:"icon-btn banner-github",
        "aria-label":"View source on GitHub"
      },svg({viewBox:"0 0 16 16",width:"20",height:"20","aria-hidden":"true"},path({d:GITHUB_PATH})))
    ),
    showIosWarning
      ? div({className:"ios-ouf flex no-wrap vhcenter gutter-trbl-1 card-text-universe"},
          div({className:"box"},t("warn_ios")),
          button({className:"gutter-trbl-1 ok-btn btn-primary",onClick:closeWarning},t("ok")+" 😢"))
      : undefined
  );
},cssLoaded);
