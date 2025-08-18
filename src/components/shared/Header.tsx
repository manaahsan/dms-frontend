import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export const Header = () => {
  return (
    <div className="grid grid-cols-6 p-2">
      <div className="col-span-2 col-start-3 ">
        <Input className="rounded-full"  placeholder="Search here "/>
      </div>
      <div className="col-span-2 flex justify-end">
        <Avatar>
          <AvatarImage src="https://github.com/shadcn.png" />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
};
