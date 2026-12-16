import el,{div,span,a,label,input,nav,select,option,fragment,strong,button} from "/Utils/elements.js";
import {useCallback,useState,useRef,useContext,useEffect} from "/cdn/react";
import {Globals} from "/Views/index.js";
import loadCss from "/Utils/load-css.js";
import useLang,{SUPPORTED_LANGUAGES} from "/Utils/use-lang.js";
import {getBackup,saveCard} from "/Utils/service.js";
import BatchExport from "/Views/batch-export.js";
import useToggle from "/Utils/use-toggle.js";
import {jsonToBlob} from "/Components/export.js";
import BatchDelete from "/Views/batch-delete.js";

const cssLoaded = loadCss("/Components/side-bar.css");
const THEMES = ["oled","dark","light","flash-bomb"];
const EXPORT_FORMATS = ["png","webp","jpeg","json","svg"];
const THEME_CLASSES = ["oled","dark","light","flash-bomb"];

function downloadBlob(blob,fileName){
  if(window.AndroidNativeInterface){
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = function(){
      const match = /data:([^;]+);(([^;]+);)*base64,/.exec(reader.result);
      const [full,mime] = match;
      const message = JSON.stringify({image:reader.result.substr(full.length),fileName});
      window.AndroidNativeInterface.postMessage(message);
    };
  }else{
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
  }
}

export default el(function SideBar({open,onClose}){
  const t = useLang();
  const globals = useContext(Globals);
  const lowSpecs = globals.state.settings.lowSpecsMode === true;
  const [importing,setImporting] = useToggle(false);
  const fileInputRef = useRef();
  const close = useCallback(()=>{if(onClose) onClose();},[onClose]);

  useEffect(()=>{
    document.body.classList.remove(...THEME_CLASSES);
    document.body.classList.add(globals.state.settings.theme || "oled");
  },[globals.state.settings.theme]);

  useEffect(()=>{
    if(!open) return;
    const onKeyDown = e=>{if(e.key === "Escape") close();};
    window.addEventListener("keydown",onKeyDown);
    return ()=>window.removeEventListener("keydown",onKeyDown);
  },[open,close]);

  const exportSave = useCallback(async()=>{
    const backup = await getBackup();
    const text = JSON.stringify(backup);
    downloadBlob(jsonToBlob(text),"card-data.json");
  },[]);

  const importSave = useCallback(async event=>{
    setImporting(true);
    const parsed = await new Promise(resolve=>{
      const reader = new FileReader();
      const file = event.target.files[0];
      reader.addEventListener("load",()=>{
        let data;
        try{data = JSON.parse(reader.result);}catch(err){data = {};}
        resolve(data || {});
      });
      if(file) reader.readAsText(file);
      else resolve({});
    });
    const legacyCards = [
      {key:"savedChampions1",type:"champion1"},
      {key:"savedChampions2",type:"champion2"},
      {key:"savedChampions3",type:"champion3"},
      {key:"savedFollowers",type:"follower"},
      {key:"savedKeywords",type:"keyword"},
      {key:"savedLandmarks",type:"landmark"},
      {key:"savedSpells",type:"spell"}
    ].map(entry=>{
      if(!parsed[entry.key]) return [];
      return parsed[entry.key].map(({id,cardData})=>{
        cardData.id = id;
        cardData.type = entry.type;
        if(cardData.rarity === "gemless" || cardData.rarity === "none") cardData.rarity = "";
        cardData.dataVersion = 2;
        return cardData;
      });
    }).flat();
    const cards = parsed.cards ? parsed.cards.filter(card=>card.dataVersion === 2) : [];
    for(const card of [...legacyCards,...cards]){
      if(Object.prototype.hasOwnProperty.call(card,"clan") && !Array.isArray(card.clan)){
        card.clan = card.clan ? [card.clan] : [];
      }
    }
    const allCards = [...legacyCards,...cards];
    for(const card of allCards){
      await saveCard(card.id,card);
    }
    setImporting(false);
    document.location.reload();
  },[setImporting]);

  const openBatchExport = useCallback(()=>{
    globals.setView(BatchExport);
    close();
  },[globals.setView,close]);

  const openBatchDelete = useCallback(()=>{
    globals.setView(BatchDelete);
    close();
  },[globals.setView,close]);

  const patch = globals.patchSettings;
  const settings = globals.state.settings;

  return fragment(
    div({
      className:"side-bar-backdrop "+(open?"open":""),
      onClick:close,
      "aria-hidden":"true"
    }),
    nav({
      className:"side-bar "+(open?"open":""),
      "aria-label":"Menu",
      "aria-hidden":open?undefined:"true"
    },
      div({className:"side-bar-header"},
        span({className:"side-bar-title"},
          span({className:"banner-mark","aria-hidden":"true"},"LoR"),
          t("lor_card_maker")
        ),
        button({className:"icon-btn",type:"button",onClick:close,"aria-label":"Close menu"},
          div({className:"icon multiply"}))
      ),
      div({className:"side-bar-body"},
        div({className:"menu-section"},
          label({className:"menu-field"},
            span({className:"menu-field-label"},t("theme")),
            select({
              value:settings.theme || "oled",
              onChange:e=>patch({theme:e.target.value}),
              className:"select-theme"
            },THEMES.map(theme=>option({key:theme,value:theme},t(theme))))
          ),
          label({className:"menu-field"},
            span({className:"menu-field-label"},t("language")),
            select({
              value:settings.lang || "en_us",
              onChange:e=>patch({lang:e.target.value}),
              className:"select-theme"
            },SUPPORTED_LANGUAGES.map(lang=>option({key:lang,value:lang},t(lang))))
          ),
          label({className:"menu-field"},
            span({className:"menu-field-label"},t("export_format")),
            select({
              value:settings.exportFormat || "png",
              onChange:e=>patch({exportFormat:e.target.value}),
              className:"select-theme"
            },EXPORT_FORMATS.map(format=>option({key:format,value:format},t(format))))
          ),
          label({className:"menu-field"},
            span({className:"menu-field-label"},t("low_specs_mode")),
            select({
              value:settings.lowSpecsMode ? "1" : "0",
              onChange:e=>patch({lowSpecsMode:!!parseInt(e.target.value)}),
              className:"select-theme"
            },option({value:"1"},t("on")),option({value:"0"},t("off")))
          )
        ),
        div({className:"menu-section"},
          strong({className:"menu-section-title"},t("custom_cards")),
          div({className:"menu-list"},
            button({className:"menu-item",type:"button",onClick:openBatchExport},
              span({},t("batch_export"))
            ),
            button({className:"menu-item danger",type:"button",onClick:openBatchDelete},
              span({},t("bulk_delete"))
            )
          )
        ),
        div({className:"menu-section"},
          div({className:"menu-list"},
            button({className:"menu-item",type:"button",onClick:exportSave},
              span({},t("export_save"))
            ),
            label({className:"menu-item"},
              span({},t("import_save")),
              importing?span({className:"icon loading"}):undefined,
              input({className:"hide",accept:"application/json",type:"file",onChange:importSave})
            )
          )
        ),
        div({className:"menu-list"},
          a({
            href:"https://github.com/muggy8/lor-card-maker/issues",
            className:"menu-item",
            target:"_blank",
            rel:"noopener noreferrer"
          },
            span({},t("report_bug")),
            span({className:"menu-item-icon icon link","aria-hidden":"true"})
          )
        )
      )
    )
  );
},cssLoaded);
