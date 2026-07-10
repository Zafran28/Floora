import useLoadArtistImage from "@/hooks/useLoadArtistImage";
import { Artists } from "@/types"
import Image from "next/image";

interface ModalArtistItemProps{
    data : Artists
    onClick : (id :string) => void
    selected : boolean;
}

const ModalArtistItem : React.FC<ModalArtistItemProps> = ({
    data,
    onClick,
    selected,
}) => {

    const imagePath = useLoadArtistImage(data)
    return ( 
            <div onClick={() => onClick(data.id)}
                className={`flex items-center justify-center border-2 px-2 py-1 
                rounded-md gap-2 ${
                    selected ? "border-emerald-500" : "border-emerald-100"
                        }`} 
                >
            <div className="w-6 h-6 flex items-center justify-center 
            bg-neutral-400 rounded-md relative overflow-hidden">
                <Image src={imagePath || "/public/img/MAHALINI-1-scaled-e1712041300652.jpg"}  
                    alt={data.author}
                    fill 
                    className="object-cover"
                    sizes='100%'
                 />
            </div>
            <p className="w-full text-sm text-neutral-400 truncate font-semibold ">
                {data?.author}
            </p>
        </div>
     );
}
 
export default ModalArtistItem;