import svgPaths from "./svg-cyp7sfgm68";
type SheshaLogoProps = {
  className?: string;
  emblem?: "B" | "W";
  logo?: "B" | "H" | "V" | "W";
  type?: "Emblem" | "Logo";
};

export default function SheshaLogo({ className, emblem = "W", logo = "V", type = "Logo" }: SheshaLogoProps) {
  const isEmblemAndIsWAndWOrBAndB = type === "Emblem" && ((logo === "W" && emblem === "W") || (logo === "B" && emblem === "B"));
  const isLogoAndH = type === "Logo" && logo === "H";
  const isLogoAndHAndW = type === "Logo" && logo === "H" && emblem === "W";
  const isLogoAndV = type === "Logo" && logo === "V";
  return (
    <div className={className || `relative ${isLogoAndV ? "h-[938px] w-[608.397px]" : isEmblemAndIsWAndWOrBAndB ? "h-[673.385px] w-[357.438px]" : "h-[414px] w-[1259.533px]"}`}>
      {isLogoAndH && (
        <>
          <div className="absolute h-[414px] left-0 top-0 w-[219.755px]">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 219.755 414">
              <g id="Frame 2">
                <path d={svgPaths.p325edb80} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector" />
              </g>
            </svg>
          </div>
          <div className="absolute h-[398.747px] left-[270px] top-[3px] w-[989.533px]">
            <div className="absolute inset-[0_0_-2.63%_0]">
              <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 989.533 409.222">
                <g id="Group 1">
                  <path d={svgPaths.p3f206500} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector" />
                  <path d={svgPaths.p2d5de500} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_2" />
                  <path d={svgPaths.p397c9100} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_3" />
                  <path d={svgPaths.p4b08700} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_4" />
                  <path d={svgPaths.p6f18700} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_5" />
                  <path d={svgPaths.p20c22600} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_6" />
                  <path d={svgPaths.p377db400} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_7" />
                  <path d={svgPaths.p2c15a500} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_8" />
                  <path d={svgPaths.p3299fe00} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_9" />
                  <path d={svgPaths.p2ef65600} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_10" />
                  <path d={svgPaths.p19870d30} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_11" />
                  <path d={svgPaths.pe857cc0} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_12" />
                  <path d={svgPaths.pbaf42c0} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_13" />
                  <path d={svgPaths.p117d7b00} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_14" />
                  <path d={svgPaths.p10240500} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_15" />
                  <path d={svgPaths.p178a2fa0} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_16" />
                  <path d={svgPaths.p2780ba00} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_17" />
                  <path d={svgPaths.p13c4d200} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_18" />
                  <path d={svgPaths.p2bb7e900} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_19" />
                  <path d={svgPaths.pd981200} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_20" />
                  <path d={svgPaths.p10d5f800} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_21" />
                  <path d={svgPaths.p38475e00} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_22" />
                  <path d={svgPaths.p3a412580} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_23" />
                  <path d={svgPaths.p29a9a280} fill={isLogoAndHAndW ? "var(--fill-0, white)" : "var(--fill-0, #010101)"} id="Vector_24" />
                </g>
              </svg>
            </div>
          </div>
        </>
      )}
      {isEmblemAndIsWAndWOrBAndB && (
        <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 357.438 673.385">
          <path d={svgPaths.peffb200} fill={type === "Emblem" && logo === "B" && emblem === "B" ? "var(--fill-0, #010101)" : "var(--fill-0, white)"} id="Vector" />
        </svg>
      )}
      {isLogoAndV && (
        <>
          <div className="absolute inset-[0_21.15%_28.21%_20.1%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 357.438 673.385">
              <path d={svgPaths.peffb200} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[73.18%_79.77%_24.4%_18.17%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 12.5246 22.7324">
              <path d={svgPaths.p3f2d6700} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[73.19%_31.36%_24.51%_66.56%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 12.6507 21.5561">
              <path d={svgPaths.p92b5480} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[74.92%_65.19%_8.34%_14.72%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 122.219 157.02">
              <path d={svgPaths.p350dbf00} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[74.93%_16.68%_8.35%_63.06%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 123.299 156.827">
              <path d={svgPaths.p1e9df400} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[77.17%_86.89%_8.35%_0]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 79.7734 135.847">
              <path d={svgPaths.p31bbc780} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[77.17%_36.78%_8.35%_50.11%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 79.782 135.783">
              <path d={svgPaths.p38cb2cb0} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[81.08%_51.99%_8.38%_33.98%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 85.3678 98.861">
              <path d={svgPaths.p2fdb1330} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[81.06%_0_8.36%_84.62%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 93.5629 99.2502">
              <path d={svgPaths.pfb98180} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[94.63%_6.38%_0.13%_89.28%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 26.4378 49.1865">
              <path d={svgPaths.pe354f30} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[94.69%_1.22%_4.39%_95.75%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 18.445 8.60764">
              <path d={svgPaths.p1b10af00} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[94.95%_28.61%_0.13%_64.42%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 42.4234 46.1124">
              <path d={svgPaths.p622e500} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[94.95%_17.59%_0.13%_75.23%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 43.653 46.1124">
              <path d={svgPaths.p17b2efe0} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[94.95%_93.39%_0.13%_0.04%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 39.9641 46.1124">
              <path d={svgPaths.p34316000} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[95.22%_39.12%_0.13%_56.43%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 27.0526 43.653">
              <path d={svgPaths.p1839bd00} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[95.28%_76.11%_0.13%_19.55%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 26.4378 43.0382">
              <path d={svgPaths.p39acf80} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[96.07%_86.62%_0.13%_7.32%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 36.8899 35.6602">
              <path d={svgPaths.p1bf71b80} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[96%_80.86%_0.13%_13.99%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 31.3564 36.2751">
              <path d={svgPaths.p3d0a6e00} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[96.07%_70.04%_0.13%_24.4%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 33.8157 35.6602">
              <path d={svgPaths.p24fec00} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[96.07%_51.65%_0.13%_42.79%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 33.8157 35.6602">
              <path d={svgPaths.pa761400} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[96%_44.37%_0.13%_49.76%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 35.6602 36.2751">
              <path d={svgPaths.p3d867400} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[96%_11.53%_0.13%_82.91%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 33.8157 36.2751">
              <path d={svgPaths.p2b6e7dc0} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[96%_0.62%_0.13%_93.42%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 36.2751 36.2751">
              <path d={svgPaths.p1447b700} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[96.07%_62.77%_0.13%_31.37%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 35.6602 35.6602">
              <path d={svgPaths.p2d240700} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
          <div className="absolute inset-[96.07%_57.71%_0_38.75%]" data-name="Vector">
            <svg className="absolute block inset-0 size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 21.5191 36.8899">
              <path d={svgPaths.p13277900} fill="var(--fill-0, #010101)" id="Vector" />
            </svg>
          </div>
        </>
      )}
    </div>
  );
}