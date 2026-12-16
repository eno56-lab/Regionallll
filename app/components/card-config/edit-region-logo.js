import el,{div,label,strong,img} from "/Utils/elements.js";
import useLang from "/Utils/use-lang.js";
import {REGION_KEYS} from "/Components/card-template/region.js";
import loadCss from "/Utils/load-css.js";

const cssLoaded = loadCss("/Components/card-config/edit-region-logo.css");

export default el(function EditRegionLogo({value,updateValue}){
  const t = useLang();
  const current = Array.isArray(value) ? value[0] : (typeof value === "string" ? value : "");
  return div({className:"edit-region-logo box"},
    label({},strong({},t("region_icon"))),
    div({className:"edit-region-logo-grid"},
      REGION_KEYS.map(key=>{
        const url = `/Assets/region/${key}.png`;
        const selected = current === url || current === key;
        return div({
          key,
          className:"edit-region-logo-item "+(selected ? "selected" : ""),
          role:"button",
          tabIndex:0,
          title:key,
          onClick:()=>updateValue([url]),
          onKeyDown:e=>{if(e.key === "Enter" || e.key === " "){e.preventDefault();updateValue([url]);}}
        },img({src:url,alt:key}));
      })
    )
  );
},cssLoaded);
