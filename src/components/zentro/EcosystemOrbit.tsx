import orbitImage from "@/assets/ecosystem-orbit.png";

export default function EcosystemOrbit() {
  return (
    <section className="w-full bg-white py-12 md:py-16 px-4">
      <div className="max-w-6xl mx-auto">
        <img
          src={orbitImage}
          alt="The Zentroverse Ecosystem — One Universe. Nine Products. ZentroFLOW, ZentroBOT, ZentroDIAL, ZentroTRACK, ZentroSURE, ZentroOS, ZentroADS, ZentroDEAL, ZentroSIGHT around the Zentroverse Core."
          className="w-full h-auto"
          loading="lazy"
        />
      </div>
    </section>
  );
}
