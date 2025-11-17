import { useLottie } from 'lottie-react';
import Fire from "../assets/Fire.json"


const FireIcon = () => {

    const style = {
        height: 36,
    };

    const options = {
        animationData: Fire,
        loop: true,
        autoplay: true
    };

    const { View } = useLottie(options, style);

    return (
        <>{View}</>
    );
};

export default FireIcon;
