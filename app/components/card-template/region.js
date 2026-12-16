import el,{div} from "/Utils/elements.js";
import SvgWrap from "/Components/card-template/svg-wrap.js";
import loadCss from "/Utils/load-css.js";
import dataUri from "/Utils/datauri.js";
import useAssetCache from "/Utils/use-asset-cache.js";

const cssLoaded = loadCss("/Components/card-template/region.css");

export const DEFAULT_REGION_LOGO = "/Assets/region/runeterra.png";

export const REGION_KEYS = [
  "piltoverzaun","noxus","demacia","freljord","ionia","shadowisles","bilgewater",
  "targon","ixtal","bandlecity","void","shurima","runeterra","spiritblossom"
];

export function getRegionKey(region){
  return typeof region === "string" ? region : region.id;
}

function firstValidIcon(source){
  if(!source) return "";
  if(typeof source === "string") return source.trim();
  const candidates = [];
  if(source.icon) candidates.push(source.icon);
  if(Array.isArray(source.icons)) candidates.push(...source.icons);
  else if(typeof source.icons === "string") candidates.push(source.icons);
  return candidates.find(value=>typeof value === "string" && value.trim() !== "")?.trim() || "";
}

function builtInRegionKey(source){
  const id = typeof source === "string" ? source : source.id;
  const name = typeof source === "string" ? source : source.name;
  const fromId = String(id || "").toLowerCase().replace(/[^a-z]/g,"");
  if(REGION_KEYS.includes(fromId)) return fromId;
  const fromName = String(name || "").toLowerCase().replace(/[^a-z]/g,"");
  if(REGION_KEYS.includes(fromName)) return fromName;
  return "";
}

export function getRegionIconUrl(region, list=[]){
  if(!region) return "";
  if(typeof region === "string") return `/Assets/region/${region}.png`;
  const found = (list||[]).find(item=>item && item.id === region.id) || region;
  const icon = firstValidIcon(found) || (found !== region ? firstValidIcon(region) : "");
  if(icon) return icon;
  const key = builtInRegionKey(found);
  return key ? `/Assets/region/${key}.png` : "";
}

export function loadRegionIconDataUri(region, list=[]){
  const url = getRegionIconUrl(region, list);
  if(!url) return Promise.resolve("");
  if(url.startsWith("data:")) return Promise.resolve(url);
  return dataUri(url).catch(()=> "");
}

export default el(function Region(card){
  const icon = getRegionIconUrl(card) || DEFAULT_REGION_LOGO;
  const loaded = useAssetCache(resolve=>{
    if(!icon) return resolve("");
    if(icon.startsWith("data:")) return resolve(icon);
    dataUri(icon).then(resolve, ()=>resolve(icon));
  }, [icon], icon);
  const hasIcon = Boolean(loaded);
  return SvgWrap({width:256,height:256,loading:Boolean(icon && !loaded),isInclusion:card.isInclusion},
    div({className:"custom-region-preview " + (hasIcon ? "" : "empty card-text-bold"), id:card.id},
      hasIcon
        ? div({className:"region-icon-render",style:{backgroundImage:`url(${loaded})`}})
        : (card.name || "")
    )
  );
}, cssLoaded);
