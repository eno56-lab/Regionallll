import el,{button,div,input,label,section,span,strong,svg,path} from "/Utils/elements.js";
import {useContext,useState,createElement} from "/cdn/react";
import {Globals} from "/Views/index.js";
import loadCss from "/Utils/load-css.js";
import useLang from "/Utils/use-lang.js";
import {getCardList} from "/Utils/service.js";
import ListLimit from "/Components/list-limit.js";
import DeckBuilder from "/Views/deck-builder.js";
import Spell from "/Components/card-template/spell.js";
import Champion1 from "/Components/card-template/champion1.js";
import Champion2 from "/Components/card-template/champion2.js";
import Champion3 from "/Components/card-template/champion3.js";
import Follower from "/Components/card-template/follower.js";
import Landmark from "/Components/card-template/landmark.js";
import Keyword from "/Components/card-template/keyword.js";
import Region,{getRegionIconUrl} from "/Components/card-template/region.js";
import CardEditor from "/Views/card-editor.js";
import useAssetCache from "/Utils/use-asset-cache.js";
import DeckIcon from "/Components/deck/deck-icon.js";
import PocContent from "/Components/card-template/poc-content.js";

const BASE_CARD = {
  name:"",
  mana:0,
  clan:[],
  art:"",
  id:"",
  faction:[],
  keywords:[],
  effect:"",
  orangeWords:[],
  blueWords:[],
  dataVersion:2,
  transform:{x:0,y:0,scale:1},
  associatedCards:[],
  fileName:""
};
const DEFAULT_SHADE = {blur:15,darkness:.25,gradientLocation:[50,75]};
Object.freeze(DEFAULT_SHADE);
Object.freeze(DEFAULT_SHADE.gradientLocation);
export const defaultShade = DEFAULT_SHADE;

const CARD_TYPES = [
  {component:Champion1,labelKey:"champ1",editor:CardEditor(Champion1,{...BASE_CARD,power:0,health:0,lvup:"",rarity:"champion",type:"champion1",shade:DEFAULT_SHADE})},
  {component:Champion2,labelKey:"champ2",editor:CardEditor(Champion2,{...BASE_CARD,power:0,health:0,lvup:"",rarity:"",type:"champion2",shade:DEFAULT_SHADE})},
  {component:Champion3,labelKey:"champ3",editor:CardEditor(Champion3,{...BASE_CARD,power:0,health:0,lvup:"",rarity:"",type:"champion3",shade:DEFAULT_SHADE})},
  {component:Spell,labelKey:"spell",editor:CardEditor(Spell,{...BASE_CARD,power:null,health:null,speed:undefined,rarity:"",type:"spell",power:null,health:null,textBgColor:null,mana:"",lvup:""})},
  {component:Spell,labelKey:"equipment",editor:CardEditor(Spell,{...BASE_CARD,power:null,health:null,speed:"equipment",rarity:"",keywords:["equipment"],type:"spell",power:0,health:0,textBgColor:null,mana:0,lvup:""})},
  {component:Follower,labelKey:"follower",editor:CardEditor(Follower,{...BASE_CARD,power:0,health:0,lvup:"",rarity:"",type:"follower",shade:DEFAULT_SHADE})},
  {component:Landmark,labelKey:"landmark",editor:CardEditor(Landmark,{...BASE_CARD,lvup:"",rarity:"",keywords:["landmark"],type:"landmark",shade:DEFAULT_SHADE})},
  {component:Keyword,labelKey:"keyword",editor:CardEditor(Keyword,{id:"",name:"",fileName:"",type:"keyword",effect:"",blueWords:[],orangeWords:[],dataVersion:2,icons:[],largerIcon:false})},
  {component:Region,labelKey:"region",editor:CardEditor(Region,{id:"",name:"",fileName:"",type:"region",dataVersion:2,icons:[]})},
  {component:DeckIcon,labelKey:"deck",beta:true,editor:DeckBuilder},
  {component:PocContent,labelKey:"poc_power",editor:CardEditor(PocContent,{id:"",name:"",fileName:"",type:"poc",pocType:"power",rarity:"",effect:"",blueWords:[],orangeWords:[],dataVersion:2,art:"",transform:{x:0,y:0,scale:1}}),beta:true},
  {component:PocContent,labelKey:"poc_item",editor:CardEditor(PocContent,{id:"",name:"",fileName:"",type:"poc",pocType:"item",rarity:"",effect:"",blueWords:[],orangeWords:[],dataVersion:2,art:"",transform:{x:0,y:0,scale:1}}),beta:true},
  {component:PocContent,labelKey:"poc_relic",editor:CardEditor(PocContent,{id:"",name:"",fileName:"",type:"poc",pocType:"relic",rarity:"",effect:"",blueWords:[],orangeWords:[],dataVersion:2,art:"",transform:{x:0,y:0,scale:1}}),beta:true}
];

export function typeToComponent(type){
  switch(type){
    case "champion1":return Champion1;
    case "champion2":return Champion2;
    case "champion3":return Champion3;
    case "landmark":return Landmark;
    case "follower":return Follower;
    case "spell":return Spell;
    case "keyword":return Keyword;
    case "region":return Region;
    case "deck":return DeckIcon;
    case "poc":return PocContent;
    default:return;
  }
}

const cssLoaded = loadCss("/Views/list.css");

function SearchIcon(){
  return svg({className:"home-search-icon",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"2","stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true"},
    createElement("circle",{cx:"11",cy:"11",r:"7"}),
    createElement("line",{x1:"21",y1:"21",x2:"16.65",y2:"16.65"})
  );
}

export default el(function ListView(){
  const globals = useContext(Globals);
  const t = useLang();
  const lowSpecs = globals.state.settings.lowSpecsMode === true;
  const includeDeck = useAssetCache(cb=>{getCardList({include:"deck"}).then(cb);},[],[]);
  const [query,setQuery] = useState("");
  const search = (query || "").toLowerCase().trim();
  const maxPreview = lowSpecs ? 4 : undefined;

  const newTiles = CARD_TYPES.map(type=>{
    const artName = t("new_label",{cardType:t(type.labelKey),betaIf:type.beta?t("beta"):""},false);
    const title = t(type.labelKey);
    if(search && !artName.toLowerCase().includes(search) && !title.toLowerCase().includes(search)) return null;
    return div({
      className:"tile",
      key:type.labelKey,
      role:"button",
      tabIndex:0,
      onClick:()=>{globals.setView(type.editor);},
      onKeyDown:e=>{if(e.key === "Enter" || e.key === " "){e.preventDefault();globals.setView(type.editor);}}
    },
      div({className:"tile-preview"},
        type.component({...type.editor.defaultCardData,name:artName})
      ),
      div({className:"tile-meta"},
        span({className:"tile-title"},title),
        type.beta?span({className:"tile-badge"},t("beta")):undefined
      )
    );
  }).filter(Boolean);

  const savedTiles = includeDeck.map(card=>{
    const Component = typeToComponent(card.type);
    if(!Component) return null;
    if(search && card.name && !card.name.toLowerCase().includes(search)) return null;
    let displayCard = card;
    if(card.type === "region" && !getRegionIconUrl(card)){
      const borrowed = includeDeck
        .flatMap(other=>Array.isArray(other.faction) ? other.faction : [])
        .find(entry=>entry && typeof entry === "object" && entry.id === card.id && entry.icon);
      if(borrowed) displayCard = {...card,icon:borrowed.icon};
    }
    let preview;
    try{
      preview = Component(displayCard);
    }catch(err){
      preview = Component({name:t("error_loading_card",{cardName:card.name})});
    }
    return div({
      className:"tile",
      key:card.id,
      role:"button",
      tabIndex:0,
      onClick:()=>{
        const type = CARD_TYPES.find(entry=>entry.component === Component);
        globals.setView(type.editor);
        globals.patchState({cardId:card.id});
      },
      onKeyDown:e=>{
        if(e.key === "Enter" || e.key === " "){
          e.preventDefault();
          const type = CARD_TYPES.find(entry=>entry.component === Component);
          globals.setView(type.editor);
          globals.patchState({cardId:card.id});
        }
      }
    },
      div({className:"tile-preview"},preview),
      div({className:"tile-meta"},
        span({className:"tile-title"},card.name || t(card.type === "deck" ? "deck" : card.type))
      )
    );
  }).filter(Boolean);

  const hasResults = newTiles.length || savedTiles.length;

  return section({id:"card-type-list",className:"page"},
    div({className:"home-hero"},
      createElement("h2",{className:"home-hero-title"},t("i_want_to_make")),
      div({className:"home-search"},
        SearchIcon(),
        input({
          className:"home-search-input",
          value:query,
          type:"search",
          placeholder:t("search"),
          "aria-label":t("search"),
          onChange:e=>setQuery(e.target.value || "")
        }),
        query
          ? button({className:"home-search-clear",type:"button",onClick:()=>setQuery(""),"aria-label":"Clear"},
              div({className:"icon multiply"}))
          : undefined
      )
    ),
    !hasResults
      ? div({className:"home-empty"},
          div({className:"home-empty-icon icon multiply","aria-hidden":"true"}),
          createElement("p",{className:"home-empty-title"},t("error")),
          createElement("p",{className:"home-empty-hint"},t("search")+": "+query)
        )
      : undefined,
    newTiles.length
      ? div({className:"home-section"},
          div({className:"section-heading"},
            createElement("h2",{},t("new")),
            span({className:"count"},newTiles.length)
          ),
          div({className:"tile-grid"},
            ListLimit({defaultSize:maxPreview},newTiles)
          )
        )
      : undefined,
    savedTiles.length
      ? div({className:"home-section"},
          div({className:"section-heading"},
            createElement("h2",{},t("custom_cards")),
            span({className:"count"},savedTiles.length)
          ),
          div({className:"tile-grid"},
            ListLimit({defaultSize:maxPreview},savedTiles)
          )
        )
      : undefined
  );
},cssLoaded);
