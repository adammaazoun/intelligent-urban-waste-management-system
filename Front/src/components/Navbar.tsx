interface NavbarProps {
  navBarHeight: string;
} 

const Navbar = ({ navBarHeight }: NavbarProps) => {
  return (
    // todo: check if we're gonna delete the previous width or no this how it was    w-[calc(100vw-2rem-2rem)] 
    <nav className={`flex items-center w-fit bar`} style={{ height: navBarHeight }}>
        <a href="/">
          <img className='h-14 w-14' src="./smart-bin.png" alt="" />
        </a>
    </nav>
  );
};

export default Navbar;