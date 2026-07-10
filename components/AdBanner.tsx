// components/AdBanner.tsx
interface AdBannerProps {
  image: string;
}

const AdBanner: React.FC<AdBannerProps> = ({ image }) => {
  return (
    <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 w-72 h-40 bg-black/80 rounded-md p-4 flex flex-col items-center justify-center">
      <img
        src={image}
        alt="Ad Banner"
        className="w-full h-10 object-cover rounded-md mb-2"
      />
      <p className="text-white text-center text-sm">Sponsored Ad</p>
    </div>
  );
};

export default AdBanner;
