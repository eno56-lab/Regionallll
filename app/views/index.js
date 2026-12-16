import {useState,useCallback,useEffect,useRef,createContext,createElement} from "/cdn/react";
import el from "/Utils/elements.js";
import ListView from "/Views/list.js";
import {BannerBar,SideBar} from "/Components/index.js";
import {getSettings,saveSettings,getCardList} from "/Utils/service.js";
import {scaleFontSize} from "/Components/card-template/effect-text.js";
import {SUPPORTED_LANGUAGES} from "/Utils/use-lang.js";

export const Globals = createContext({lang:"en_us",card:null,translations:{}});
export let navigationHistory = [];

export default el(function App({root}){
  const [translations,setTranslations] = useState({});
  const [state,setState] = useState({view:ListView,defaultBg:true,settings:{lang:"en_us"}});
  const [menuOpen,setMenuOpen] = useState(false);

  useEffect(()=>{
    scaleFontSize.lowSpecsMode = !!state.settings.lowSpecsMode;
  },[state.settings.lowSpecsMode]);

  let nextState = {...state};
  const patchState = useCallback(patch=>{
    const merged = {...nextState,...patch};
    Object.keys(merged).forEach(key=>{if(merged[key] === undefined) delete merged[key];});
    nextState = merged;
    const changed = Object.keys(merged).map(key=>merged[key] !== state[key]).reduce((a,b)=>a||b,false);
    if(changed) setState(merged);
  },[state,setState]);

  useEffect(()=>{
    let all = {};
    SUPPORTED_LANGUAGES.forEach(lang=>{
      fetch(`/Assets/lang/${lang}.json`)
        .then(res=>res.json())
        .then(data=>{all = {...all,[lang]:data}; setTranslations(all);});
    });
  },[setTranslations]);

  useEffect(()=>{
    getSettings().then(settings=>patchState({settings}));
  },[]);

  const [customKeywords,setCustomKeywords] = useState([]);
  const refreshCustomKeywords = useCallback(()=>getCardList({only:"keyword"}).then(setCustomKeywords),[]);
  useEffect(()=>{refreshCustomKeywords();},[]);

  const [customRegions,setCustomRegions] = useState([]);
  const refreshCustomRegions = useCallback(()=>getCardList({only:"region"}).then(setCustomRegions),[]);
  useEffect(()=>{refreshCustomRegions();},[]);

  const patchSettings = useCallback(patch=>{
    const settings = {...state.settings,...patch};
    patchState({settings});
    saveSettings(settings);
  },[state.settings,patchState]);

  const stateRef = useRef();
  useEffect(()=>{stateRef.current = patchState;},[patchState]);

  const allowBack = useRef(()=>true);
  useEffect(()=>{
    navigationHistory.push(state.view);
    const onPopState = function(event){
      if(allowBack.current() === false){
        event.preventDefault();
        event.stopPropagation();
        history.pushState({},"");
        return;
      }
      navigationHistory.splice(-1,1);
      const previous = navigationHistory[navigationHistory.length-1];
      if(!previous){
        navigationHistory.push(state.view);
        stateRef.current({view:ListView});
        return;
      }
      refreshCustomKeywords();
      refreshCustomRegions();
      stateRef.current({view:previous});
    };
    window.addEventListener("popstate",onPopState);
    return ()=>window.removeEventListener("popstate",onPopState);
  },[]);

  const setView = useCallback(view=>{
    setMenuOpen(false);
    window.scrollTo(0,0);
    requestAnimationFrame(()=>{
      stateRef.current({view});
      history.pushState({},"");
      navigationHistory.push(view);
    });
  },[]);

  useEffect(()=>{
    if(!root) return;
    const height = (state.bannerHeight || 0)+"px";
    root.style.setProperty("padding-top",height);
    root.style.setProperty("--banner-height",height);
    const isLowSpecs = state.settings.lowSpecsMode === true;
    if(isLowSpecs && !document.documentElement.classList.contains("low-spec-mode")){
      document.documentElement.classList.add("low-spec-mode");
    }else if(!isLowSpecs && document.documentElement.classList.contains("low-spec-mode")){
      document.documentElement.classList.remove("low-spec-mode");
    }
  },[state.bannerHeight,root,state.settings.lowSpecsMode]);

  return createElement(Globals.Provider,{
    value:{
      state,
      setState,
      patchState,
      translations,
      setView,
      patchSettings,
      getAllowBack:()=>allowBack.current,
      customKeywords,
      customRegions,
      refreshCustomRegions,
      setAllowBack:value=>{allowBack.current = value;}
    }
  },
    createElement(BannerBar,{
      onMenuClick:()=>setMenuOpen(open=>!open),
      menuOpen
    }),
    createElement(SideBar,{
      open:menuOpen,
      onClose:()=>setMenuOpen(false)
    }),
    state.view()
  );
});
