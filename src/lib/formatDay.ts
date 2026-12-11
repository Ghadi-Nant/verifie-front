import dayjs from 'dayjs'
import 'dayjs/locale/fr'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.locale('fr')
dayjs.extend(relativeTime)

export type DateFormatType = 'full' | 'short' | 'time' | 'relative'

export const formatDate = (date: string | Date | number | null | undefined, format: DateFormatType | string = 'full') => {
    if (!date) return '_'

    const d = dayjs(date)

    if(!d.isValid()) return 'Date invalide !'

    switch (format) {
        case "full":
            return d.format('DD MM YYYY, HH:mm')
        
        case 'short':
            return d.format('DD MM YYYY');

        case 'time':
            return d.format('HH:mm')

        case 'relative':
            return d.fromNow()

        default:
            return d.format(format)
    }
}