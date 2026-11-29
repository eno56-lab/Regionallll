import factory, { div } from "/Utils/elements.js"
import SvgWrap from "/Components/card-template/svg-wrap.js"
import loadCss from "/Utils/load-css.js"
import datauri from "/Utils/datauri.js"
import useAssetCache from "/Utils/use-asset-cache.js"

const cssLoaded = loadCss("/Components/card-template/region.css")

export function getRegionKey(region) {
    return typeof region === "string" ? region : region.id
}

export function getRegionIconUrl(region, customRegions = []) {
    if (!region) {
        return ""
    }
    if (typeof region === "string") {
        return `/Assets/region/${region}.png`
    }
    const liveRegion = (customRegions || []).find(r => r && r.id === region.id)
    const source = liveRegion || region
    return source.icon || (source.icons && source.icons[0]) || ""
}

export function loadRegionIconDataUri(region, customRegions = []) {
    const url = getRegionIconUrl(region, customRegions)
    if (!url) {
        return Promise.resolve("")
    }
    if (url.startsWith("data:")) {
        return Promise.resolve(url)
    }
    return datauri(url)
}

function RegionComponent(props) {
    const rawIcon = props.icon || (props.icons && props.icons[0]) || ""

    const iconUri = useAssetCache(updateIconUri => {
        if (!rawIcon) {
            return updateIconUri("")
        }
        if (rawIcon.startsWith("data:")) {
            return updateIconUri(rawIcon)
        }
        datauri(rawIcon).then(updateIconUri)
    }, [rawIcon])

        return SvgWrap(
        {
            width: 256,
            height: 256,
            loading: Boolean(rawIcon && !iconUri),
            isInclusion: props.isInclusion,
        },
        div(
            {
                className: `custom-region-preview ${iconUri ? "" : "empty card-text-bold"}`,
                id: props.id,
            },
            iconUri
                ? div({
                    className: "region-icon-render",
                    style: {
                        backgroundImage: `url(${iconUri})`,
                    },
                })
                : (props.name || "")
        )
    )
}

export default factory(RegionComponent, cssLoaded)
