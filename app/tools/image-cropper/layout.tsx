import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Image Cropper - Free Online | CalcTools",
  description: "Crop images with preset aspect ratios and draggable crop area",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
