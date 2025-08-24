import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select";
  
  type Option = {
    label: string;
    value: string;
  };
  
  type CustomSelectProps = {
    placeholder?: string;
    options: Option[];
    value?: string;
    onChange?: (value: string) => void;
    className?: string;
  };
  
  export const CustomSelect = ({
    placeholder = "Select",
    options,
    value,
    onChange,
    className,
  }: CustomSelectProps) => {
    return (
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className={`w-[180px] ${className}`}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  };
  