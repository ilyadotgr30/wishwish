import { useState } from 'react';
export function Avatar({
  name,
  src,
  small = false,
}: {
  name: string;
  src: string | null;
  small?: boolean;
}) {
  const [failed, setFailed] = useState<string>();
  return (
    <span
      className={`mx-auto grid place-items-center rounded-full border-[4px] border-white bg-blush text-3xl font-bold shadow-[0_3px_8px_#101d3d25] overflow-hidden ${small ? 'size-16' : 'size-24'}`}
    >
      {src && failed !== src ? (
        <img
          className="w-full h-full object-cover"
          src={src}
          referrerPolicy="no-referrer"
          alt=""
          onError={() => setFailed(src)}
        />
      ) : (
        Array.from(name)[0]
      )}
    </span>
  );
}
