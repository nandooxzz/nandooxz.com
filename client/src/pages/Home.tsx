import { motion } from 'framer-motion';
import { FallingPattern } from '@/components/ui/falling-pattern';
import { Button } from '@/components/ui/button';
import { FaSpotify, FaInstagram, FaYoutube, FaDropbox } from 'react-icons/fa';

import { Card,CardAction,CardContent,CardDescription,CardFooter,CardHeader,CardTitle } from '@/components/ui/card';
import { Avatar,AvatarImage,AvatarFallback } from '@radix-ui/react-avatar';
import { Link } from 'wouter';
import { VibeTurntable } from '@/components/vibe/VibeTurntable';


/**
 * Falling Pattern Landing Page - Hero Only
 * Design: Dark theme with neon green accent
 * 
 * Color Palette:
 * - Background: Pure black (#000000)
 * - Accent: Bright lime green (#00FF00)
 * - Text: White (#FFFFFF)
 * 
 * Typography:
 * - Display: Sora (700 weight)
 * - Body: Inter (400 weight)
 * 
 * Motion Philosophy:
 * - Entrance animations: fade + scale(0.95) over 200ms
 * - Hover states: scale(1.02) over 150ms
 * - Continuous falling pattern animation
 */

const SOCIALS = [
	{ name: 'STASH KIT (FREE DEMO)', url: 'https://drive.google.com/file/d/17JhaL4PxdTwiT1CCs_mw9qVhr5lyQBZM/view?usp=sharing', color: '#0088cc', icon: <FaDropbox/> },
	{ name: 'Instagram', url: 'https://www.instagram.com/prod.nandooxz/', color: '#f0f0f0', icon: <FaInstagram /> },
	{ name: 'Spotify', url: 'https://open.spotify.com/artist/3XQcfKwJ2V7A953V4BbI0H', color: '#00FF00', icon: <FaSpotify /> },
	{ name: 'Youtube', url: 'https://www.youtube.com/@prod.nandooxz', color: '#fb2c36', icon: <FaYoutube /> },
];

export default function Home() {
	return (
		<div className="min-h-screen bg-black overflow-x-hidden select-none">
			{/* Hero Section with FallingPattern */}
			<section className="relative w-full min-h-screen flex items-center justify-center overflow-hidden py-4 sm:py-8">
				{/* Animated Background Pattern */}
				<div className="absolute inset-0 z-0">
					<FallingPattern
						color="#00FF00"
						backgroundColor="#000000"
						duration={150}
						blurIntensity="1.5em"
						density={1}
						className="h-full w-full [mask-image:radial-gradient(ellipse_at_center,transparent_0%,black_70%)]"
					/>
				</div>

				<div className="relative z-11 flex w-full max-w-[1100px] flex-col items-center gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
					{/* canvas 3D pequeno em cima do card de links, na mesma largura */}
					<div className="flex w-full flex-col items-center gap-9 sm:gap-9">
						{/* nando e o Bro nas mesas, em 3D interativo (modelos da cena do esquete) */}
						<motion.div
							className="w-full max-w-[500px]"
							initial={{ opacity: 0, y: 30 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.8, delay: 0.5 }}
						>
							<VibeTurntable className="h-[180px] w-full sm:h-[210px]" />
						</motion.div>

						{/* Hero Content */}
						<motion.div
							className="relative text-center w-full max-w-[500px] min-w-[300px]"
							initial={{ opacity: 0, y: 30 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.8, delay: 0.3 }}
						>
							<Card className='gap-3 py-4 sm:gap-6 sm:py-6'>
								<CardHeader className='px-4 sm:px-6'>
									<CardTitle className='text-sm sm:text-base'>I'm nandooxz</CardTitle>
									<CardDescription className='text-xs sm:text-sm'>Producer / Beatmaker</CardDescription>
									<CardAction>
										<Avatar>
											<AvatarImage src="https://i.imgur.com/LTnGtl5.png" className='size-9 rounded-4xl sm:size-11'/>
											<AvatarFallback>CN</AvatarFallback>
										</Avatar>
									</CardAction>
								</CardHeader>
								<CardContent className='flex flex-col gap-1.5 px-4 sm:gap-2 sm:px-6'>
									<a href={'https://www.beatstars.com/prodnandooxz'} target={'_blank'}><Button className='w-full bg-black hover:bg-red-700 border-red-700 border-[1px] h-10 px-4 text-xs sm:h-9 sm:p-6 sm:text-sm text-red-700 hover:text-white'><svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 24 24" fill="#C10007"><path fill="#C10007" d="m17.217 11.996l-3.308 1.079v3.478l-2.052-2.818l-3.309 1.079l2.043-2.818l-2.043-2.819l3.31 1.08l2.05-2.819v3.487zm0 0v7.277H6.854V4.584h10.363zl4.585-1.49v-7.67L19.135 0H2.198v24h16.92l2.684-2.685v-7.83z"/></svg> BEATSTARS</Button></a>
									<a href={'https://kits.nandooxz.com'} target={'_blank'}><Button className='w-full hover:bg-purple-700 bg-black border-purple-700 border-[1px] h-10 px-4 text-xs sm:h-9 sm:p-6 sm:text-sm text-white'><img src="https://payhip.com/cdn-cgi/image/format=auto/https://pe56d.s3.amazonaws.com/o_1jt6h9vms151c9631denkdl15od1f.jpg" alt="Stash Kit Cover" className="w-[24px] rounded-md sm:w-[32px]"/> STASH KIT</Button></a>
									{SOCIALS.map((social) => (
											<a href={social.url} target={'_blank'}><Button style={{ color: social.color }} className='w-full bg-black hover:bg-black hover:border-[#00ff005d] border-transparent border-[1px] h-10 px-4 text-xs sm:h-9 sm:p-6 sm:text-sm'>{social.icon} {social.name}</Button></a>
										)
									)}
								</CardContent>
								<CardFooter className='px-4 sm:px-6'>
									<span className='text-xs text-gray-600 sm:text-sm'>&copy; {new Date().getFullYear()} nandooxz</span>
								</CardFooter>
							</Card>
						</motion.div>
					</div>

					<Link href="/privacy-policy">
						<a className="text-gray-400 hover:text-lime-500 transition-colors text-xs sm:text-sm">
							Privacy Policy
						</a>
					</Link>
				</div>
			</section>
		</div>
	);
}
