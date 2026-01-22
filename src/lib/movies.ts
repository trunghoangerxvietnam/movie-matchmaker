export interface Movie {
    id: number;
    title: string;
    year: number;
    genre: string[];
    image: string;
    rating: number;
    summary: string;
    director?: string;
    cast?: { name: string; image: string; character: string }[];
}

export const MOCK_MOVIES: Movie[] = [
    {
        id: 1,
        title: "Inception",
        year: 2010,
        genre: ["Khoa học viễn tưởng", "Hành động"],
        image: "https://image.tmdb.org/t/p/w500/9gk7admal4zl248skdF1d0Jz1ic.jpg",
        rating: 8.8,
        summary: "Một kẻ cắp chuyên đánh cắp bí mật của các tập đoàn thông qua việc sử dụng công nghệ chia sẻ giấc mơ, được giao nhiệm vụ ngược lại là gieo một ý tưởng vào tâm trí của một C.E.O.",
        director: "Christopher Nolan",
        cast: [
            { name: "Leonardo DiCaprio", image: "https://image.tmdb.org/t/p/w200/wo2hJpn04vbtmh0B9utCFdsQhxM.jpg", character: "Dom Cobb" },
            { name: "Joseph Gordon-Levitt", image: "https://image.tmdb.org/t/p/w200/4HnFwX5q5dJD4q4o9q0t5q5q5q5.jpg", character: "Arthur" },
            { name: "Elliot Page", image: "https://image.tmdb.org/t/p/w200/vGf9Ddd0d9Q9999999999999999.jpg", character: "Ariadne" }
        ]
    },
    {
        id: 2,
        title: "The Dark Knight",
        year: 2008,
        genre: ["Hành động", "Tội phạm", "Chính kịch"],
        image: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
        rating: 9.0,
        summary: "Khi kẻ điên loạn được biết đến với cái tên Joker gây ra sự tàn phá và hỗn loạn cho người dân Gotham, Batman phải chấp nhận một trong những thử thách tâm lý và thể chất lớn nhất về khả năng chống lại sự bất công của mình.",
    },
    {
        id: 3,
        title: "Interstellar",
        year: 2014,
        genre: ["Khoa học viễn tưởng", "Phiêu lưu", "Chính kịch"],
        image: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
        rating: 8.6,
        summary: "Một nhóm các nhà thám hiểm du hành qua một lỗ sâu trong không gian với nỗ lực đảm bảo sự sống còn của nhân loại.",
    },
    {
        id: 4,
        title: "Pulp Fiction",
        year: 1994,
        genre: ["Tội phạm", "Chính kịch"],
        image: "https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
        rating: 8.9,
        summary: "Cuộc sống của hai sát thủ mafia, một võ sĩ quyền Anh, một tên trùm xã hội đen và vợ hắn, cùng một cặp đôi cướp quán ăn đan xen trong bốn câu chuyện về bạo lực và sự cứu rỗi.",
    },
    {
        id: 5,
        title: "Spirited Away",
        year: 2001,
        genre: ["Hoạt hình", "Gia đình", "Giả tưởng"],
        image: "https://image.tmdb.org/t/p/w500/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg",
        rating: 8.6,
        summary: "Trong khi gia đình chuyển đến vùng ngoại ô, một cô bé 10 tuổi ủ rũ lang thang vào một thế giới được cai trị bởi các vị thần, phù thủy và linh hồn, nơi con người bị biến thành thú vật.",
    },
];
