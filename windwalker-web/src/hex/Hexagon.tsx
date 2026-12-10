"use client";
import { useZoom } from "../providers/ZoomProvider";
import { hexToPixel, hexPoints } from "~/hex/utilities";
import { hexFill } from "~/assets/assets";

interface Point {
  x: number;
  y: number;
}

interface HexagonProps {
  q: number;
  r: number;
  tile: {
    name?: string;
    color?: string;
  };
  onClick: () => void;
}

const Hexagon: React.FC<HexagonProps> = ({ q, r, tile, onClick }) => {
  const { hexSize } = useZoom();
  const coordinates: Point = hexToPixel(q, r, hexSize);

  // Le remplissage est derive directement du registre d'assets: meme resultat
  // au rendu serveur et client, donc pas d'etat ni d'effet necessaire.
  const image = hexFill(tile);

  return (
    <g
      transform={`translate(${coordinates.x}, ${coordinates.y})`}
      onClick={onClick}
      className="cursor-pointer hover:opacity-80"
    >
      <polygon
        points={hexPoints(hexSize)}
        fill={image}
        stroke="#999"
        strokeWidth="1"
      />
    </g>
  );
};

export default Hexagon;
