import factory, { label, div, strong, img } from "/Utils/elements.js"
import useLang from "/Utils/use-lang.js"
import { useCallback, useContext } from "/cdn/react"
import { Globals } from "/Views/index.js"

export const regionOptions = [
    "piltoverzaun",
    "noxus",
    "demacia",
    "freljord",
    "ionia",
    "shadowisles",
    "bilgewater",
    "targon",
    "ixtal",
    "bandlecity",
    "void",
    "shurima",
    "runeterra",
    "spiritblossom",
]

function EditRegionComponent(props) {
    const translate = useLang()
    const { customRegions = [] } = useContext(Globals)

    const toggleFaction = useCallback((factionName) => {
        const factionNameIndex = props.value.indexOf(factionName)
        if (factionNameIndex > -1) {
            const toggledOffState = props.value.filter(name => name !== factionName)
            return props.updateValue(toggledOffState)
        }
        const toggledOnState = [...props.value, factionName]
        if (toggledOnState.length > 3) {
            return props.updateValue(toggledOnState.slice(-3))
        }
        props.updateValue(toggledOnState)
    }, [props.value, props.updateValue])

    const toggleCustomFaction = useCallback((customRegion) => {
        const existingIndex = props.value.findIndex(item =>
            typeof item === "object" && item !== null && item.id === customRegion.id
        )
        if (existingIndex > -1) {
            const toggledOffState = props.value.filter(item =>
                !(typeof item === "object" && item !== null && item.id === customRegion.id)
            )
            return props.updateValue(toggledOffState)
        }
        const serializedRegion = {
            id: customRegion.id,
            name: customRegion.name,
            icon: customRegion.icon || (customRegion.icons && customRegion.icons[0]) || "",
        }
        const toggledOnState = [...props.value, serializedRegion]
        if (toggledOnState.length > 3) {
            return props.updateValue(toggledOnState.slice(-3))
        }
        props.updateValue(toggledOnState)
    }, [props.value, props.updateValue])

    return label(
        div(
            strong(translate("region"))
        ),
        div(
            { className: "flex gutter-b-2 gutter-t-.5" },
            regionOptions.map(regionName => {
                const isChecked = props.value.some(checkedValue => checkedValue === regionName)

                return div(
                    {
                        className: `box-3 clickable flex column vhcenter ${isChecked ? "" : "ghost"}`,
                        key: regionName,
                        onClick: () => toggleFaction(regionName),
                    },
                    img({
                        src: `/Assets/region/${regionName}.png`,
                    })
                )
            }),
            customRegions.map(customRegion => {
                const iconSrc = customRegion.icon || (customRegion.icons && customRegion.icons[0])
                if (!iconSrc) {
                    return undefined
                }
                const isChecked = props.value.some(checkedValue =>
                    typeof checkedValue === "object" && checkedValue !== null && checkedValue.id === customRegion.id
                )

                return div(
                    {
                        className: `box-3 clickable flex column vhcenter ${isChecked ? "" : "ghost"}`,
                        key: customRegion.id,
                        title: customRegion.name,
                        onClick: () => toggleCustomFaction(customRegion),
                    },
                    img({
                        src: iconSrc,
                    })
                )
            })
        )
    )
}

export default factory(EditRegionComponent)
