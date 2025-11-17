import { useLottie } from 'lottie-react';
import Fire from "../assets/Fire.json"
import { useNotification } from "../notificationProvider";



const Tester = () => {

  // const options = {
  //   animationData: Fire,
  //   loop: true,
  //   autoplay: true
  // };

  // const { View } = useLottie(options);

  // return (
  //   <>{View}</>
  // );

  const { notify } = useNotification();

  const subir = () => {
    // ... subís tu cosa
    notify("Evidencia subida con éxito 🔥", "Esta es la descripción");
  };

  return <button onClick={subir}>Subir</button>;

};

export default Tester;
